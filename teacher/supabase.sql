-- =====================================================================
--  Easy Python — база данных журнала (Supabase / PostgreSQL)
--  Заменяет Google-таблицу + Apps Script. Запускать целиком в Supabase:
--  SQL Editor → New query → вставить весь файл → Run.
--  Повторный запуск безопасен: данные не удаляются.
--
--  Таблицы закрыты от прямого доступа (RLS без политик). Сайт работает
--  только через две функции: ep_post (запись) и ep_get (чтение).
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- таблицы ----------
create table if not exists students (
  sid        text primary key,
  name       text not null default '',
  cls        text not null default '',
  pin_hash   text not null default '',
  first_at   timestamptz not null default now(),
  last_at    timestamptz not null default now(),
  pct        int  not null default 0,
  lessons    int  not null default 0,
  tasks      int  not null default 0,
  extra      int  not null default 0,
  quizzes    int  not null default 0,
  x2         int,
  x3         int,
  mods       jsonb not null default '{}',
  progress   jsonb,
  actions    int  not null default 0
);
comment on table students is 'Ученики: одна строка на ученика, последний снимок прогресса';

create table if not exists events (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  ts      text,
  sid     text not null,
  name    text,
  cls     text,
  type    text,
  module  text,
  item    text,
  title   text,
  ok      boolean,
  score   text,
  detail  text,
  code    text
);
comment on table events is 'Каждое действие ученика: урок, проверка задачи, тест, открытие страницы';
create index if not exists events_sid_id on events (sid, id desc);
create index if not exists events_sid_ts on events (sid, ts);

create table if not exists solved_code (
  sid  text not null,
  key  text not null,
  code text not null,
  at   timestamptz not null default now(),
  primary key (sid, key)
);
comment on table solved_code is 'Код последнего принятого решения каждой задачи — для входа с другого устройства';

create table if not exists deleted_students (
  sid        text primary key,
  name       text,
  cls        text,
  deleted_at timestamptz not null default now(),
  moved_to   text
);

create table if not exists settings (k text primary key, v text not null);

alter table students         enable row level security;
alter table events           enable row level security;
alter table solved_code      enable row level security;
alter table deleted_students enable row level security;
alter table settings         enable row level security;
revoke all on students, events, solved_code, deleted_students, settings from anon, authenticated;

-- ---------- вспомогательные функции ----------
create or replace function ep_norm(s text) returns text language sql immutable as $$
  select replace(lower(regexp_replace(trim(coalesce(s, '')), '\s+', ' ', 'g')), 'ё', 'е')
$$;

create or replace function ep_truthy(v jsonb) returns boolean language sql immutable as $$
  select v is not null and v not in ('false'::jsonb, 'null'::jsonb, '0'::jsonb, '""'::jsonb)
$$;

create or replace function ep_num(v jsonb) returns numeric language sql immutable as $$
  select case
    when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric
    when jsonb_typeof(v) = 'string' and (v #>> '{}') ~ '^-?[0-9]+(\.[0-9]+)?$' then (v #>> '{}')::numeric
    else 0 end
$$;

create or replace function ep_obj(v jsonb) returns jsonb language sql immutable as $$
  select case when jsonb_typeof(v) = 'object' then v else '{}'::jsonb end
$$;

create or replace function ep_int(v jsonb) returns int language sql immutable as $$
  select round(ep_num(v))::int
$$;

-- прогресс с нескольких устройств: объединяем, ничего не теряя (как mergeProgress_ в Code.gs)
create or replace function ep_merge(a jsonb, b jsonb) returns jsonb language plpgsql immutable as $$
declare
  res jsonb := '{}'; part jsonb; k text; x text; v jsonb; p jsonb; top jsonb;
begin
  a := ep_obj(a); b := ep_obj(b);
  foreach k in array array['lessons', 'tasks'] loop
    part := ep_obj(a -> k);
    for x, v in select * from jsonb_each(ep_obj(b -> k)) loop
      if ep_truthy(v) then part := part || jsonb_build_object(x, v); end if;
    end loop;
    res := res || jsonb_build_object(k, part);
  end loop;

  part := ep_obj(a -> 'fails');
  for x, v in select * from jsonb_each(ep_obj(b -> 'fails')) loop
    part := part || jsonb_build_object(x, greatest(ep_num(part -> x), ep_num(v)));
  end loop;
  res := res || jsonb_build_object('fails', part);

  part := ep_obj(a -> 'quiz');
  for x, v in select * from jsonb_each(ep_obj(b -> 'quiz')) loop
    p := part -> x;
    if not ep_truthy(p) or jsonb_typeof(p) <> 'object' then
      part := part || jsonb_build_object(x, v);
      continue;
    end if;
    top := case when ep_num(v -> 'best') > ep_num(p -> 'best') then ep_obj(v) else p end;
    part := part || jsonb_build_object(x, top || jsonb_build_object(
      'best', greatest(ep_num(p -> 'best'), ep_num(v -> 'best')),
      'attempts', greatest(ep_num(p -> 'attempts'), ep_num(v -> 'attempts')),
      'passed', ep_truthy(p -> 'passed') or ep_truthy(v -> 'passed')));
  end loop;
  res := res || jsonb_build_object('quiz', part);
  return res;
end $$;

create or replace function ep_pin_hash(name text, cls text, pin text) returns text
language sql immutable set search_path = public, extensions as $$
  select encode(extensions.digest('ep|' || ep_norm(name) || '|' || ep_norm(cls) || '|' || pin, 'sha256'), 'hex')
$$;

create or replace function ep_teacher_ok(key text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(key, '') <> '' and exists (
    select 1 from settings where k = 'teacher_key' and v = extensions.crypt(key, v))
$$;

-- Пароль учителя. Запускать только здесь, в SQL Editor:
--   select ep_set_teacher_key('ваш-пароль');
create or replace function ep_set_teacher_key(new_key text) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if length(coalesce(new_key, '')) < 6 then raise exception 'Пароль должен быть не короче 6 символов'; end if;
  insert into settings (k, v) values ('teacher_key', extensions.crypt(new_key, extensions.gen_salt('bf')))
  on conflict (k) do update set v = excluded.v;
  return 'Пароль учителя сохранён';
end $$;

-- одно событие → строка events (+ код принятого решения)
create or replace function ep_add_event(ev jsonb, st jsonb, at_ timestamptz) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  sid_ text := left(coalesce(nullif(ev ->> 'sid', ''), st ->> 'sid'), 40);
  ok_ boolean := case when ev -> 'ok' = 'true'::jsonb or ev ->> 'ok' = 'да' then true
                      when ev -> 'ok' = 'false'::jsonb or ev ->> 'ok' = 'нет' then false end;
  code_ text := left(ev ->> 'code', 20000);
begin
  insert into events (at, ts, sid, name, cls, type, module, item, title, ok, score, detail, code)
  values (at_, left(ev ->> 'ts', 40), sid_,
          left(coalesce(nullif(ev ->> 'name', ''), st ->> 'name'), 80),
          left(coalesce(nullif(ev ->> 'cls', ''), st ->> 'cls'), 20),
          left(ev ->> 'type', 20), left(ev ->> 'module', 20), left(ev ->> 'item', 60), left(ev ->> 'title', 200),
          ok_, left(ev ->> 'score', 40), left(ev ->> 'detail', 1000), code_);
  if ev ->> 'type' = 'check' and ok_ and coalesce(code_, '') <> '' then
    insert into solved_code (sid, key, code, at) values (sid_, (ev ->> 'module') || '.' || (ev ->> 'item'), code_, at_)
    on conflict (sid, key) do update set code = excluded.code, at = excluded.at
    where solved_code.at <= excluded.at;
  end if;
  return sid_ = st ->> 'sid';
end $$;

-- ---------- запись: события и прогресс от учеников, действия учителя ----------
create or replace function ep_post(body text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  b jsonb; st jsonb; sid_ text; ev jsonb; n int := 0; prev students; snap jsonb; sent jsonb; prog jsonb;
  m jsonb; merged jsonb; code jsonb := '{}'; now_ timestamptz := now(); pin_ text;
begin
  begin b := body::jsonb; exception when others then return '{"ok":false,"error":"bad json"}'; end;
  if b ? 'action' then return ep_teacher_post(b); end if;

  st := ep_obj(b -> 'student');
  sid_ := left(st ->> 'sid', 40);
  if coalesce(sid_, '') = '' or coalesce(st ->> 'name', '') = '' then return '{"ok":false,"error":"no student"}'; end if;
  if exists (select 1 from deleted_students where sid = sid_) then return '{"ok":true,"deleted":true}'; end if;

  if jsonb_typeof(b -> 'events') = 'array' then
    for ev in select e from jsonb_array_elements(b -> 'events') with ordinality t(e, i) where i <= 200 order by i loop
      if ep_add_event(ep_obj(ev), st, now_) then n := n + 1; end if;
    end loop;
  end if;

  pin_ := coalesce(st ->> 'pin', '');
  insert into students (sid, name, cls, pin_hash, first_at, last_at)
  values (sid_, left(st ->> 'name', 80), left(coalesce(st ->> 'cls', ''), 20), pin_, now_, now_)
  on conflict (sid) do nothing;
  select * into prev from students where sid = sid_ for update;

  snap := ep_obj(b -> 'snapshot');
  sent := case when jsonb_typeof(b -> 'progress') = 'object' then b -> 'progress' end;
  prog := sent;
  if sent is not null and prev.progress is not null and not ep_truthy(b -> 'progressReset') then
    m := ep_merge(sent, prev.progress);
    if m <> ep_merge(sent, '{}') then
      merged := m;
      snap := '{}'; -- снимок с этого устройства неполный — оставим прежние цифры
    end if;
    prog := m;
  end if;

  update students set
    name = left(st ->> 'name', 80),
    cls = left(coalesce(st ->> 'cls', ''), 20),
    -- PIN из базы главнее: его мог сбросить учитель
    pin_hash = case when prev.pin_hash <> '' then prev.pin_hash else pin_ end,
    last_at = now_,
    pct = case when snap ? 'pct' then ep_int(snap -> 'pct') else pct end,
    lessons = case when snap ? 'lessons' then ep_int(snap -> 'lessons') else lessons end,
    tasks = case when snap ? 'tasks' then ep_int(snap -> 'tasks') else tasks end,
    extra = case when snap ? 'extra' then ep_int(snap -> 'extra') else extra end,
    quizzes = case when snap ? 'quizzes' then ep_int(snap -> 'quizzes') else quizzes end,
    x2 = case when snap ? 'x2' then ep_int(snap -> 'x2') else x2 end,
    x3 = case when snap ? 'x3' then ep_int(snap -> 'x3') else x3 end,
    mods = case when jsonb_typeof(snap -> 'mods') = 'object' then snap -> 'mods' else mods end,
    progress = coalesce(prog, progress),
    actions = actions + n
  where sid = sid_;

  if merged is null then return '{"ok":true}'; end if;
  -- задачи, решённые на другом устройстве, — вместе с кодом решения
  select coalesce(jsonb_object_agg(c.key, c.code), '{}') into code
  from solved_code c
  where c.sid = sid_
    and ep_truthy(merged -> 'tasks' -> c.key)
    and not ep_truthy(ep_obj(sent -> 'tasks') -> c.key);
  return jsonb_build_object('ok', true, 'progress', merged, 'code', code);
end $$;

-- ---------- действия учителя ----------
create or replace function ep_teacher_post(b jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  sids text[]; keep text; keep_row students; removed int; moved int := 0; r students; pin text;
begin
  if not ep_teacher_ok(b ->> 'key') then return '{"ok":false,"error":"Неверный пароль учителя"}'; end if;

  if b ->> 'action' = 'resetPin' then
    select * into r from students where sid = b ->> 'sid' for update;
    if not found then return '{"ok":false,"error":"Ученик не найден"}'; end if;
    pin := lpad(floor(random() * 10000)::int::text, 4, '0');
    update students set pin_hash = ep_pin_hash(r.name, r.cls, pin) where sid = r.sid;
    return jsonb_build_object('ok', true, 'pin', pin, 'name', r.name, 'cls', r.cls);
  end if;

  if b ->> 'action' = 'deleteStudents' then
    keep := coalesce(b ->> 'keep', '');
    select array_agg(x) into sids from jsonb_array_elements_text(coalesce(b -> 'sids', '[]')) x where x <> '' and x <> keep;
    if sids is null then return '{"ok":false,"error":"Не выбраны ученики"}'; end if;
    if keep <> '' then
      select * into keep_row from students where sid = keep;
      if not found then return '{"ok":false,"error":"Аккаунт, который нужно оставить, не найден"}'; end if;
    end if;
    insert into deleted_students (sid, name, cls, moved_to)
    select sid, name, cls, keep from students where sid = any (sids)
    on conflict (sid) do update set deleted_at = now(), moved_to = excluded.moved_to;
    delete from students where sid = any (sids);
    get diagnostics removed = row_count;
    if keep <> '' then
      -- история копий переходит к оставшемуся аккаунту
      update events set sid = keep, name = keep_row.name, cls = keep_row.cls where sid = any (sids);
      get diagnostics moved = row_count;
      insert into solved_code (sid, key, code, at)
      select distinct on (key) keep, key, code, at from solved_code where sid = any (sids) order by key, at desc
      on conflict (sid, key) do update set code = excluded.code, at = excluded.at where solved_code.at < excluded.at;
    else
      delete from events where sid = any (sids);
    end if;
    delete from solved_code where sid = any (sids);
    return jsonb_build_object('ok', true, 'removed', removed, 'moved', moved);
  end if;

  if b ->> 'action' = 'import' then
    return ep_import(b);
  end if;

  return '{"ok":false,"error":"Неизвестное действие"}';
end $$;

-- ---------- перенос данных из Google-таблицы (вызывает сайт учителя) ----------
-- время из таблицы: пустое или непонятное значение не должно ломать перенос
create or replace function ep_ts(s text) returns timestamptz language plpgsql immutable as $$
begin
  return nullif(trim(coalesce(s, '')), '')::timestamptz;
exception when others then
  return null;
end $$;

create or replace function ep_import(b jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s jsonb; ev jsonb; ns int := 0; ne int := 0; done bigint; off bigint;
begin
  -- история переносится строго по порядку: сервер помнит, сколько строк таблицы уже перенесено.
  -- Повтор той же порции пропускается, поэтому после обрыва связи дублей не будет.
  if b ? 'offset' then
    insert into settings (k, v) values ('import:events_done', '0') on conflict (k) do nothing;
    select v::bigint into done from settings where k = 'import:events_done' for update;
    off := (b ->> 'offset')::bigint;
    if off <> done then
      return jsonb_build_object('ok', true, 'skipped', true, 'done', done, 'events', 0);
    end if;
    for ev in select * from jsonb_array_elements(coalesce(b -> 'events', '[]')) loop
      if coalesce(ev ->> 'sid', '') = '' then continue; end if;
      -- это действие уже есть в базе (пришло напрямую с сайта, а в таблицу — копией) — пропускаем
      if coalesce(ev ->> 'ts', '') <> '' and exists (
           select 1 from events e where e.sid = ev ->> 'sid' and e.ts = ev ->> 'ts'
             and e.type is not distinct from (ev ->> 'type') and e.item is not distinct from (ev ->> 'item')) then
        continue;
      end if;
      perform ep_add_event(ev, jsonb_build_object('sid', ev ->> 'sid', 'name', ev ->> 'name', 'cls', ev ->> 'cls'),
                           coalesce(ep_ts(ev ->> 'at'), ep_ts(ev ->> 'ts'), now()));
      ne := ne + 1;
    end loop;
    done := (b ->> 'next')::bigint;
    update settings set v = done::text where k = 'import:events_done';
    return jsonb_build_object('ok', true, 'done', done, 'events', ne);
  end if;

  -- ученики и удалённые копии — один раз
  if coalesce(b ->> 'batch', '') <> '' then
    insert into settings (k, v) values ('import:' || (b ->> 'batch'), now()::text) on conflict (k) do nothing;
    if not found then return jsonb_build_object('ok', true, 'skipped', true, 'students', 0, 'events', 0); end if;
  end if;
  for s in select * from jsonb_array_elements(coalesce(b -> 'students', '[]')) loop
    if coalesce(s ->> 'sid', '') = '' then continue; end if;
    insert into students (sid, name, cls, pin_hash, first_at, last_at, pct, lessons, tasks, extra, quizzes, x2, x3, mods, progress, actions)
    values (s ->> 'sid', coalesce(s ->> 'name', ''), coalesce(s ->> 'cls', ''), coalesce(s ->> 'pin', ''),
            coalesce(ep_ts(s ->> 'first'), now()), coalesce(ep_ts(s ->> 'last'), now()),
            ep_int(s -> 'pct'), ep_int(s -> 'lessons'), ep_int(s -> 'tasks'), ep_int(s -> 'extra'), ep_int(s -> 'quizzes'),
            case when ep_truthy(s -> 'x2') or s -> 'x2' = '0' then ep_int(s -> 'x2') end,
            case when ep_truthy(s -> 'x3') or s -> 'x3' = '0' then ep_int(s -> 'x3') end,
            ep_obj(s -> 'mods'), case when jsonb_typeof(s -> 'progress') = 'object' then s -> 'progress' end, ep_int(s -> 'actions'))
    on conflict (sid) do update set
      first_at = least(students.first_at, excluded.first_at),
      pin_hash = case when students.pin_hash <> '' then students.pin_hash else excluded.pin_hash end,
      progress = case when students.progress is null then excluded.progress
                      when excluded.progress is null then students.progress
                      else ep_merge(students.progress, excluded.progress) end,
      actions = students.actions + excluded.actions;
    ns := ns + 1;
  end loop;
  for s in select * from jsonb_array_elements(coalesce(b -> 'deleted', '[]')) loop
    if coalesce(s ->> 'sid', '') = '' then continue; end if;
    insert into deleted_students (sid, name, cls, moved_to) values (s ->> 'sid', s ->> 'name', s ->> 'cls', s ->> 'keep')
    on conflict (sid) do nothing;
  end loop;
  return jsonb_build_object('ok', true, 'students', ns, 'events', 0);
end $$;

create or replace function ep_event_json(e events, with_code boolean) returns jsonb language sql immutable as $$
  select jsonb_build_object('at', e.at, 'ts', coalesce(e.ts, ''), 'sid', e.sid, 'name', e.name, 'cls', e.cls,
    'type', e.type, 'module', coalesce(e.module, ''), 'item', coalesce(e.item, ''), 'title', coalesce(e.title, ''),
    'ok', case when e.ok then 'да' when not e.ok then 'нет' else '' end,
    'score', coalesce(e.score, ''), 'detail', coalesce(e.detail, ''),
    'code', case when with_code then coalesce(e.code, '') when coalesce(e.code, '') <> '' then '1' else '' end)
$$;

-- ---------- чтение: вход ученика, журнал учителя ----------
create or replace function ep_get(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare r students; lim int;
begin
  p := ep_obj(p);
  if p ->> 'action' = 'exists' then
    return jsonb_build_object('ok', true, 'exists', exists (
      select 1 from students where ep_norm(name) = ep_norm(p ->> 'name') and ep_norm(cls) = ep_norm(p ->> 'cls')));
  end if;

  if p ->> 'action' = 'restore' then
    if coalesce(p ->> 'pin', '') = '' then return '{"ok":false,"error":"Ученик не найден"}'; end if;
    select * into r from students
    where ep_norm(name) = ep_norm(p ->> 'name') and ep_norm(cls) = ep_norm(p ->> 'cls') and pin_hash = p ->> 'pin'
    order by first_at desc limit 1;
    if not found then return '{"ok":false,"error":"Ученик с таким именем, классом и PIN не найден"}'; end if;
    return jsonb_build_object('ok', true, 'sid', r.sid, 'name', r.name, 'cls', r.cls, 'progress', r.progress,
      'code', (select coalesce(jsonb_object_agg(key, code), '{}') from solved_code where sid = r.sid));
  end if;

  if not ep_teacher_ok(p ->> 'key') then return '{"ok":false,"error":"Неверный пароль учителя"}'; end if;

  if p ->> 'action' = 'summary' then
    return jsonb_build_object('ok', true,
      'students', (select coalesce(jsonb_agg(jsonb_build_object(
          'sid', sid, 'name', name, 'cls', cls, 'first', first_at, 'last', last_at, 'pct', pct, 'lessons', lessons,
          'tasks', tasks, 'extra', extra, 'quizzes', quizzes, 'mods', mods, 'actions', actions,
          'x2', coalesce(x2::text, ''), 'x3', coalesce(x3::text, '')) order by last_at desc), '[]') from students),
      'events', (select coalesce(jsonb_agg(j order by id desc), '[]')
                 from (select e.id, ep_event_json(e, false) j from events e order by e.id desc limit 400) t));
  end if;

  if p ->> 'action' = 'student' then
    lim := least(greatest(coalesce(ep_int(p -> 'limit'), 0), 1), 20000);
    if p -> 'limit' is null then lim := 5000; end if;
    return jsonb_build_object('ok', true,
      'events', (select coalesce(jsonb_agg(j order by id desc), '[]')
                 from (select e.id, ep_event_json(e, true) j from events e where e.sid = p ->> 'sid' order by e.id desc limit lim) t));
  end if;

  return '{"ok":true,"hello":"Easy Python"}';
end $$;


-- тот же ep_post, но с безымянным параметром: сайт шлёт text/plain без лишнего
-- предварительного запроса CORS (быстрее) и может отправить данные при закрытии вкладки
create or replace function ep_beacon(text) returns jsonb
language sql security definer set search_path = public as $$ select ep_post($1) $$;

-- ---------- права: снаружи доступны только ep_post, ep_beacon и ep_get ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function ep_post(text) to anon, authenticated;
grant execute on function ep_get(jsonb) to anon, authenticated;
grant execute on function ep_beacon(text) to anon, authenticated;

-- запросам сайта даём до 30 секунд вместо 3 (перенос большой порции истории)
alter role anon set statement_timeout = '30s';
notify pgrst, 'reload config';

select 'Готово: таблицы и функции Easy Python созданы' as result;
