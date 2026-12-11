-- From 2026-12-11 a day counts for the streak only when today's session (theory + words +
-- speaking) is completed. Earlier days keep the old rule so nobody loses their streak.
create or replace function public.widget_status(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_since date := current_date - 400;
  v_strict date := date '2026-12-11';
  v_result jsonb;
begin
  if p_token_hash is null or length(p_token_hash) <> 64 then
    return null;
  end if;

  update public.widget_tokens set last_used_at = now()
  where token_hash = p_token_hash
  returning user_id into v_user;
  if v_user is null then
    return null;
  end if;

  select jsonb_build_object(
    'name', split_part(coalesce(p.display_name, ''), ' ', 1),
    'timezone', p.timezone,
    'dates', coalesce((
      select jsonb_agg(distinct d order by d)
      from (
        select ps.session_date as d from public.practice_sessions ps
          where ps.user_id = v_user and ps.status = 'completed' and ps.session_date >= v_since
        union
        select s.session_date from public.daily_sessions s
          where s.user_id = v_user and s.session_date >= v_since and s.session_date < v_strict
            and (s.word_done or s.expression_done or s.review_done or s.mistake_done)
        union
        select e.entry_date from public.diary_entries e
          where e.user_id = v_user and e.entry_date >= v_since and e.entry_date < v_strict
        union
        select c.for_date from public.challenges c
          where c.user_id = v_user and c.status = 'done' and c.for_date >= v_since and c.for_date < v_strict
      ) days
    ), '[]'::jsonb)
  )
  into v_result
  from public.profiles p
  where p.id = v_user;

  return v_result;
end;
$$;

revoke all on function public.widget_status(text) from public;
grant execute on function public.widget_status(text) to anon, authenticated;
