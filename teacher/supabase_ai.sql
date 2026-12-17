-- =====================================================================
-- Easy Python — ИИ-разбор решений (Claude Haiku 5.5, ночной пакет).
-- Для основного сайта и PRO сразу. Запускать в Supabase → SQL Editor
-- ПОСЛЕ supabase.sql (и supabase_pro.sql). Повторный запуск безопасен.
-- =====================================================================

-- ---------- таблицы ----------
create table if not exists ai_tasks (
  scope     text not null,              -- 'main' или 'pro'
  key       text not null,              -- «m1.t1»
  title     text not null default '',
  statement text not null default '',
  solution  text not null default '',
  module    text not null default '',   -- название модуля (тема)
  at        timestamptz not null default now(),
  primary key (scope, key)
);
comment on table ai_tasks is 'Условия задач курса — их присылает журнал учителя, чтобы ИИ знал, что требовалось';

create table if not exists ai_reviews (
  id        bigint generated always as identity primary key,
  scope     text not null,
  sid       text not null,
  key       text not null,
  ev_id     bigint not null,            -- проверка, код которой разбирается
  code_md5  text not null,
  status    text not null default 'queued',   -- queued → sent → done | error
  batch_id  text,
  result    jsonb,
  model     text,
  queued_at timestamptz not null default now(),
  sent_at   timestamptz,
  done_at   timestamptz,
  unique (scope, sid, key)
);
create index if not exists ai_reviews_status on ai_reviews (status, ev_id desc);
comment on table ai_reviews is 'ИИ-разбор последнего принятого решения каждой задачи ученика';

create table if not exists ai_batches (
  id         text primary key,
  created_at timestamptz not null default now(),
  n          int not null default 0,
  status     text not null default 'in_progress',
  ended_at   timestamptz
);

alter table ai_tasks   enable row level security;
alter table ai_reviews enable row level security;
alter table ai_batches enable row level security;
revoke all on ai_tasks, ai_reviews, ai_batches from anon, authenticated;

-- служебные настройки: секрет для ночного запуска и дневной лимит разборов
insert into settings (k, v) values ('ai_cron_secret', md5(random()::text || clock_timestamp()::text) || md5(random()::text))
  on conflict (k) do nothing;
insert into settings (k, v) values ('ai_daily_limit', '1500') on conflict (k) do nothing;

-- все проверки задач обеих версий в одном виде
create or replace view ai_events as
  select 'main'::text as scope, id, at, sid, type, module, item, title, ok, detail, code from events
  union all
  select 'pro'::text, id, at, sid, type, module, item, title, ok, detail, code from pro_events;
revoke all on ai_events from anon, authenticated;

-- ---------- для ночной функции (только сервер) ----------
-- новые и изменённые решения → в очередь
create or replace function ai_collect() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  with last_ok as (
    select distinct on (e.scope, e.sid, e.module, e.item)
      e.scope, e.sid, e.module || '.' || e.item as key, e.id, md5(e.code) as h
    from ai_events e
    where e.type = 'check' and e.ok and coalesce(e.code, '') <> '' and coalesce(e.module, '') <> '' and coalesce(e.item, '') <> ''
      and length(e.code) < 20000
    order by e.scope, e.sid, e.module, e.item, e.id desc
  ), alive as (
    select l.* from last_ok l
    where (l.scope = 'main' and exists (select 1 from students s where s.sid = l.sid))
       or (l.scope = 'pro'  and exists (select 1 from pro_students s where s.sid = l.sid))
  )
  insert into ai_reviews (scope, sid, key, ev_id, code_md5)
  select scope, sid, key, id, h from alive
  on conflict (scope, sid, key) do update
    set ev_id = excluded.ev_id, code_md5 = excluded.code_md5, status = 'queued', queued_at = now(), batch_id = null
    where ai_reviews.code_md5 <> excluded.code_md5 and ai_reviews.status <> 'sent';
  get diagnostics n = row_count;
  return n;
end $$;

-- очередь с контекстом: условие, код, история попыток, другие решения ученика (без имён)
create or replace function ai_pending(lim int) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x ->> 'ord' desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', r.id, 'ord', (case when r.scope = 'main' then '1' else '0' end) || lpad(r.ev_id::text, 20, '0'), 'scope', r.scope, 'key', r.key,
      'title', coalesce(nullif(t.title, ''), e.title, ''),
      'module', coalesce(t.module, ''),
      'statement', left(coalesce(t.statement, ''), 4000),
      'solution', left(coalesce(t.solution, ''), 3000),
      'code', e.code,
      'meta', coalesce(substring(e.detail from '⟦(\{.*\})⟧'), ''),
      'failed', (select count(*) from ai_events f where f.scope = r.scope and f.sid = r.sid and f.type = 'check'
                   and f.module || '.' || f.item = r.key and not f.ok and f.id < r.ev_id),
      'tries', (select coalesce(jsonb_agg(left(f.code, 1500) order by f.id), '[]'::jsonb) from (
                  select f.id, f.code from ai_events f where f.scope = r.scope and f.sid = r.sid and f.type = 'check'
                    and f.module || '.' || f.item = r.key and not f.ok and f.id < r.ev_id and coalesce(f.code, '') <> ''
                  order by f.id desc limit 2) f),
      'other', (select coalesce(jsonb_agg(left(o.code, 1200)), '[]'::jsonb) from (
                  select e2.code from ai_reviews r2 join ai_events e2 on e2.scope = r2.scope and e2.id = r2.ev_id
                  where r2.scope = r.scope and r2.sid = r.sid and r2.key <> r.key
                  order by r2.ev_id desc limit 2) o)
    ) as x
    from ai_reviews r
    join ai_events e on e.scope = r.scope and e.id = r.ev_id
    left join ai_tasks t on t.scope = r.scope and t.key = r.key
    where r.status = 'queued'
    order by (r.scope = 'main') desc, r.ev_id desc   -- сначала основной сайт, PRO — когда его очередь пуста
    limit greatest(coalesce(lim, 0), 0)
  ) q
$$;

create or replace function ai_mark_sent(ids bigint[], batch text) returns void
language sql security definer set search_path = public as $$
  insert into ai_batches (id, n) values (batch, coalesce(array_length(ids, 1), 0)) on conflict (id) do nothing;
  update ai_reviews set status = 'sent', batch_id = batch, sent_at = now() where id = any(ids);
$$;

-- результаты пакета: [{id, status, result, model}]
create or replace function ai_save(items jsonb, batch text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update ai_reviews r set
    status = i ->> 'status',
    result = case when i ? 'result' then i -> 'result' else r.result end,
    model = coalesce(i ->> 'model', r.model),
    done_at = case when i ->> 'status' in ('done', 'error') then now() else r.done_at end,
    batch_id = case when i ->> 'status' = 'queued' then null else r.batch_id end
  from jsonb_array_elements(items) i
  where r.id = (i ->> 'id')::bigint and r.batch_id = batch;
  get diagnostics n = row_count;
  if batch is not null and items is not null then
    update ai_batches set status = 'ended', ended_at = now() where id = batch;
    -- что не пришло в ответе — снова в очередь
    update ai_reviews set status = 'queued', batch_id = null where batch_id = batch and status = 'sent';
  end if;
  return n;
end $$;

create or replace function ai_open_batches() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id), '{}') from ai_batches where status <> 'ended'
$$;

create or replace function ai_quota() returns int
language sql stable security definer set search_path = public as $$
  select greatest(coalesce((select v::int from settings where k = 'ai_daily_limit'), 1500)
    - (select count(*) from ai_reviews where sent_at > now() - interval '20 hours')::int, 0)
$$;

create or replace function ai_secret_ok(s text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(s, '') <> '' and exists (select 1 from settings where k = 'ai_cron_secret' and v = s)
$$;

revoke all on function ai_collect(), ai_pending(int), ai_mark_sent(bigint[], text), ai_save(jsonb, text),
  ai_open_batches(), ai_quota(), ai_secret_ok(text) from public, anon, authenticated;

-- ---------- для журнала учителя (сайт) ----------
-- кто спрашивает: учитель основного сайта (пароль) или учитель/админ PRO (токен входа)
create or replace function ai_who(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p ->> 'scope' = 'pro' then return pro_who(p ->> 'token'); end if;
  if p ->> 'scope' = 'main' and ep_teacher_ok(p ->> 'key') then return '{"role":"admin"}'; end if;
  return null;
end $$;

-- условия задач курса из журнала: {scope, key|token, tasks:[{k,t,s,sol,m}]}
create or replace function ai_put_tasks(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare who jsonb; n int;
begin
  who := ai_who(p);
  if who is null then return '{"ok":false,"auth":false,"error":"Нет доступа"}'; end if;
  insert into ai_tasks (scope, key, title, statement, solution, module, at)
  select p ->> 'scope', left(x ->> 'k', 80), left(coalesce(x ->> 't', ''), 200), left(coalesce(x ->> 's', ''), 6000),
         left(coalesce(x ->> 'sol', ''), 6000), left(coalesce(x ->> 'm', ''), 200), now()
  from jsonb_array_elements(coalesce(p -> 'tasks', '[]')) x
  where coalesce(x ->> 'k', '') ~ '^[A-Za-z0-9_]+\.[A-Za-z0-9_]+$'
  on conflict (scope, key) do update set title = excluded.title, statement = excluded.statement,
    solution = excluded.solution, module = excluded.module, at = now();
  get diagnostics n = row_count;
  insert into settings (k, v) values ('ai_tasks_hash:' || (p ->> 'scope'), coalesce(p ->> 'hash', ''))
    on conflict (k) do update set v = excluded.v;
  return jsonb_build_object('ok', true, 'saved', n);
end $$;

-- разборы одного ученика: {scope, key|token, sid}  или только хэш условий: {scope, key|token, action:'hash'}
create or replace function ai_get(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare who jsonb; sid_ text := p ->> 'sid';
begin
  who := ai_who(p);
  if who is null then return '{"ok":false,"auth":false,"error":"Нет доступа"}'; end if;
  if p ->> 'action' = 'hash' then
    return jsonb_build_object('ok', true, 'hash', (select v from settings where k = 'ai_tasks_hash:' || (p ->> 'scope')));
  end if;
  if p ->> 'scope' = 'pro' and who ->> 'role' <> 'admin'
     and not exists (select 1 from pro_students s where s.sid = sid_ and s.tid = who ->> 'id') then
    return '{"ok":false,"error":"Это не ваш ученик"}';
  end if;
  return jsonb_build_object('ok', true, 'reviews', coalesce((
    select jsonb_agg(jsonb_build_object('key', r.key, 'status', r.status, 'result', r.result, 'model', r.model,
      'done', r.done_at, 'queued', r.queued_at) order by r.key)
    from ai_reviews r where r.scope = p ->> 'scope' and r.sid = sid_), '[]'::jsonb));
end $$;

revoke all on function ai_who(jsonb) from public, anon, authenticated;
grant execute on function ai_get(jsonb), ai_put_tasks(jsonb) to anon, authenticated;

-- ---------- ночной запуск ----------
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 22:00 по Астане (17:00 UTC): собрать новые решения и отправить пакет
select cron.schedule('ai-review-submit', '0 17 * * *', $cron$
  select net.http_post(
    url := 'https://kqfjpumsvhyfszxtrltj.supabase.co/functions/v1/ai-review?do=submit',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select v from public.settings where k = 'ai_cron_secret')),
    body := '{}'::jsonb, timeout_milliseconds := 120000)
$cron$);

-- каждый час: забрать готовые разборы
select cron.schedule('ai-review-poll', '25 * * * *', $cron$
  select net.http_post(
    url := 'https://kqfjpumsvhyfszxtrltj.supabase.co/functions/v1/ai-review?do=poll',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select v from public.settings where k = 'ai_cron_secret')),
    body := '{}'::jsonb, timeout_milliseconds := 120000)
$cron$);

notify pgrst, 'reload schema';
select 'Готово: ИИ-разбор подключён к базе' as result;
