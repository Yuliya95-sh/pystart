-- =====================================================================
--  Easy Python — исправление переноса истории из Google-таблицы.
--  Запустить в Supabase: SQL Editor → New query → вставить → Run.
--  Ничего не удаляет; учеников и уже перенесённое не трогает.
-- =====================================================================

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

revoke execute on function ep_ts(text) from public, anon, authenticated;
revoke execute on function ep_import(jsonb) from public, anon, authenticated;

-- запросам сайта даём до 30 секунд вместо 3 (перенос большой порции истории)
alter role anon set statement_timeout = '30s';
notify pgrst, 'reload config';

select 'Готово: перенос истории исправлен' as result;
