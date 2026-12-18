-- 1. Learner payload (lms/public): no emails/accounts, archived courses as title-only stubs (keeps old certificates), no answer keys
create or replace function public.lms_public_of(cat jsonb) returns jsonb language sql immutable as $$
  select jsonb_set(jsonb_set(cat, '{users}', coalesce((
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', u->'id', 'name', u->'name', 'role', u->'role', 'cohort', u->'cohort', 'team', u->'team', 'active', u->'active', 'pending', u->'pending')))
      from jsonb_array_elements(cat->'users') u), '[]'::jsonb)),
    '{courses}', coalesce((
      select jsonb_agg(
        case when coalesce(co->>'status', '') = 'archived' then jsonb_strip_nulls(jsonb_build_object('id', co->'id', 'title', co->'title', 'status', co->'status', 'version', co->'version', 'modules', '[]'::jsonb))
        when co ? 'modules' then jsonb_set(co, '{modules}', coalesce((
          select jsonb_agg(jsonb_set(m, '{lessons}', coalesce((
            select jsonb_agg(
              case
                when l->>'type' = 'quiz' and l ? 'quiz' then jsonb_set(l, '{quiz,qs}', coalesce((select jsonb_agg(q - 'correct' - 'explain') from jsonb_array_elements(l->'quiz'->'qs') q), '[]'::jsonb))
                when jsonb_typeof(l->'checks') = 'array' then jsonb_set(l, '{checks}', coalesce((select jsonb_agg(ck - 'answer' - 'why') from jsonb_array_elements(l->'checks') ck), '[]'::jsonb))
                else l end order by lo)
            from jsonb_array_elements(m->'lessons') with ordinality x(l, lo)), '[]'::jsonb)) order by mo)
          from jsonb_array_elements(co->'modules') with ordinality y(m, mo)), '[]'::jsonb)) else co end order by cn)
      from jsonb_array_elements(cat->'courses') with ordinality z(co, cn)), '[]'::jsonb))
$$;

create or replace function public.kv_mirror() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.path = 'lms/catalog' then
    insert into public.kv (path, data, updated_at) values ('lms/public', public.lms_public_of(new.data), now())
    on conflict (path) do update set data = excluded.data, updated_at = now();
  end if;
  return new;
end $$;

-- 2. Server-owned results: learners can't write quiz attempts or knowledge-check records directly
create or replace function public.kv_enr_guard() returns trigger language plpgsql set search_path = public as $$
declare k text; v jsonb; lp jsonb;
begin
  if new.coll <> 'enrollments' or auth.uid() is null or public.lms_is_admin() or coalesce(current_setting('lms.rpc', true), '') = 'on' then return new; end if;
  if tg_op = 'INSERT' then
    new.data := jsonb_set(new.data, '{attempts}', '[]'::jsonb);
    lp := '{}'::jsonb;
    for k, v in select * from jsonb_each(coalesce(new.data->'lp', '{}'::jsonb)) loop lp := lp || jsonb_build_object(k, v - 'kc'); end loop;
    new.data := jsonb_set(new.data, '{lp}', lp);
    return new;
  end if;
  new.data := jsonb_set(new.data, '{attempts}', coalesce(old.data->'attempts', '[]'::jsonb));
  lp := '{}'::jsonb;
  for k, v in select * from jsonb_each(coalesce(new.data->'lp', '{}'::jsonb)) loop
    if old.data->'lp'->k ? 'kc' then lp := lp || jsonb_build_object(k, (v - 'kc') || jsonb_build_object('kc', old.data->'lp'->k->'kc'));
    else lp := lp || jsonb_build_object(k, v - 'kc'); end if;
  end loop;
  new.data := jsonb_set(new.data, '{lp}', lp);
  return new;
end $$;
drop trigger if exists kv_enr_guard on public.kv;
create trigger kv_enr_guard before insert or update on public.kv for each row execute function public.kv_enr_guard();

create or replace function public.lms_lesson_of(p_cid text, p_lid text) returns jsonb language sql stable security definer set search_path = public as $$
  select l from public.kv c, jsonb_array_elements(c.data->'courses') co, jsonb_array_elements(co->'modules') m, jsonb_array_elements(m->'lessons') l
  where c.path = 'lms/catalog' and co->>'id' = p_cid and l->>'id' = p_lid limit 1
$$;
revoke all on function public.lms_lesson_of(text, text) from public, anon, authenticated;

-- knowledge check: grade, record (first try kept, tries counted), return right/wrong + why
create or replace function public.lms_check(p_eid text, p_lid text, p_ckid text, p_pick int, p_at text, p_record boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e jsonb; ck jsonb; ok boolean; old jsonb; rec jsonb; lpe jsonb;
begin
  select data into e from public.kv where path = 'enrollments/' || p_eid;
  if e is null or public.lms_me() is null or not (e->>'uid' = public.lms_me()->>'id' or public.lms_is_admin()) then raise exception 'not allowed'; end if;
  select x into ck from jsonb_array_elements(coalesce(public.lms_lesson_of(e->>'cid', p_lid)->'checks', '[]'::jsonb)) x where x->>'id' = p_ckid limit 1;
  if ck is null then raise exception 'unknown check'; end if;
  ok := p_pick = (ck->>'answer')::int;
  old := e->'lp'->p_lid->'kc'->p_ckid;
  if not p_record then return jsonb_build_object('ok', ok, 'why', case when ok then ck->'why' end); end if;
  if old is not null and (coalesce((old->>'ok')::boolean, false) or coalesce((old->>'solved')::boolean, false)) then
    return jsonb_build_object('ok', true, 'why', ck->'why', 'rec', old);
  end if;
  if old is null then rec := jsonb_build_object('pick', p_pick, 'ok', ok, 'at', p_at, 'page', (ck->>'page')::int, 'last', p_pick, 'tries', 1, 'solved', ok, 'solvedAt', case when ok then p_at else '' end);
  else rec := old || jsonb_build_object('last', p_pick, 'tries', coalesce((old->>'tries')::int, 1) + 1, 'solved', ok, 'solvedAt', case when ok then p_at else coalesce(old->>'solvedAt', '') end); end if;
  lpe := coalesce(e->'lp'->p_lid, jsonb_build_object('done', false, 'started', p_at));
  lpe := jsonb_set(lpe, '{kc}', coalesce(lpe->'kc', '{}'::jsonb) || jsonb_build_object(p_ckid, rec));
  perform set_config('lms.rpc', 'on', true);
  update public.kv set data = jsonb_set(data, '{lp}', coalesce(data->'lp', '{}'::jsonb) || jsonb_build_object(p_lid, lpe)), updated_at = now() where path = 'enrollments/' || p_eid;
  perform set_config('lms.rpc', '', true);
  return jsonb_build_object('ok', ok, 'why', case when ok then ck->'why' end, 'rec', rec);
end $$;

-- quiz: grade the drawn questions, record the attempt, return results (+ key when the quiz shows feedback)
create or replace function public.lms_quiz(p_eid text, p_lid text, p_answers jsonb, p_qids jsonb, p_at text, p_expired boolean default false, p_record boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e jsonb; l jsonb; q jsonb; qid text; n int := 0; good int := 0; res jsonb := '{}'; key jsonb := '{}'; picked jsonb; corr jsonb; score int; passed boolean; fb text; att jsonb;
begin
  select data into e from public.kv where path = 'enrollments/' || p_eid;
  if e is null or public.lms_me() is null or not (e->>'uid' = public.lms_me()->>'id' or public.lms_is_admin()) then raise exception 'not allowed'; end if;
  l := public.lms_lesson_of(e->>'cid', p_lid);
  if l is null or l->>'type' <> 'quiz' then raise exception 'unknown quiz'; end if;
  for qid in select jsonb_array_elements_text(p_qids) loop
    select x into q from jsonb_array_elements(l->'quiz'->'qs') x where x->>'id' = qid limit 1;
    continue when q is null;
    n := n + 1;
    select coalesce(jsonb_agg(v order by v::int), '[]') into picked from jsonb_array_elements(coalesce(p_answers->qid, '[]')) v;
    select coalesce(jsonb_agg(v order by v::int), '[]') into corr from jsonb_array_elements(coalesce(q->'correct', '[]')) v;
    res := res || jsonb_build_object(qid, picked = corr);
    if picked = corr then good := good + 1; end if;
    key := key || jsonb_build_object(qid, jsonb_build_object('correct', q->'correct', 'explain', coalesce(q->>'explain', '')));
  end loop;
  if n = 0 then raise exception 'no questions'; end if;
  score := round(100.0 * good / n); passed := score >= coalesce((l->'quiz'->>'pass')::int, 80);
  fb := coalesce(l->'quiz'->>'feedback', 'full');
  if p_record then
    att := jsonb_build_object('lid', p_lid, 'score', score, 'passed', passed, 'answers', p_answers, 'at', p_at) || case when p_expired then '{"timedOut":true}'::jsonb else '{}'::jsonb end;
    perform set_config('lms.rpc', 'on', true);
    update public.kv set data = jsonb_set(data, '{attempts}', coalesce(data->'attempts', '[]'::jsonb) || jsonb_build_array(att)), updated_at = now() where path = 'enrollments/' || p_eid;
    perform set_config('lms.rpc', '', true);
  end if;
  return jsonb_build_object('score', score, 'passed', passed, 'res', res, 'attempt', att, 'key', case when fb = 'full' or (fb <> 'score' and passed) then key else '{}'::jsonb end);
end $$;
revoke all on function public.lms_check(text, text, text, int, text, boolean) from public, anon;
revoke all on function public.lms_quiz(text, text, jsonb, jsonb, text, boolean, boolean) from public, anon;
grant execute on function public.lms_check(text, text, text, int, text, boolean) to authenticated;
grant execute on function public.lms_quiz(text, text, jsonb, jsonb, text, boolean, boolean) to authenticated;

-- rebuild lms/public now
update public.kv set updated_at = now() where path = 'lms/catalog';
