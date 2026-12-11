-- A day is 3 stops on the Learn path, in any order: 📖 theory (a lesson), 🎙️ speak, 🔤 vocabulary.
-- stop_log keeps every stop done per (local) day, so the streak can check all three.
create table if not exists public.stop_log (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  day date not null,
  kind text not null check (kind in ('theory', 'speak', 'vocab')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day, kind, item_id)
);
alter table public.stop_log enable row level security;
create policy "own rows select" on public.stop_log for select using (user_id = auth.uid());
create policy "own rows insert" on public.stop_log for insert with check (user_id = auth.uid());

-- Which lesson a speaking session belongs to.
alter table public.practice_sessions add column if not exists lesson_id text;

-- The TYPE of a mistake (e.g. third_person_s), so "he plays" and "he sings" count as the same error.
alter table public.entry_mistakes add column if not exists rule text;
create index if not exists entry_mistakes_rule_idx on public.entry_mistakes (user_id, language, rule);

-- Widget: days done + how many of today's 3 stops are done.
-- Rules by date: from 2026-12-12 the 3 stops; on 2026-12-11 the completed session; before, any activity.
create or replace function public.widget_status(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_since date := current_date - 400;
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
    'today_stops', (
      select count(distinct sl.kind) from public.stop_log sl
      where sl.user_id = v_user and sl.day = (now() at time zone coalesce(nullif(p.timezone, ''), 'UTC'))::date
    ),
    'dates', coalesce((
      select jsonb_agg(distinct d order by d)
      from (
        select sl.day as d from public.stop_log sl
          where sl.user_id = v_user and sl.day >= date '2026-12-12'
          group by sl.day having count(distinct sl.kind) = 3
        union
        select ps.session_date from public.practice_sessions ps
          where ps.user_id = v_user and ps.status = 'completed' and ps.session_date = date '2026-12-11'
        union
        select s.session_date from public.daily_sessions s
          where s.user_id = v_user and s.session_date >= v_since and s.session_date < date '2026-12-11'
            and (s.word_done or s.expression_done or s.review_done or s.mistake_done)
        union
        select e.entry_date from public.diary_entries e
          where e.user_id = v_user and e.entry_date >= v_since and e.entry_date < date '2026-12-11'
        union
        select c.for_date from public.challenges c
          where c.user_id = v_user and c.status = 'done' and c.for_date >= v_since and c.for_date < date '2026-12-11'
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

-- Evening reminder: due when today's 3 stops aren't all done yet.
create or replace function public.claim_push_reminders(p_secret text)
returns table (id uuid, endpoint text, p256dh text, auth text, name text)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_secret is null
     or encode(extensions.digest(p_secret, 'sha256'), 'hex') <> '77ebdae7f4f4a142130c74295673b684d9457592ceff93315afdb9462ab50b2e' then
    raise exception 'forbidden';
  end if;

  return query
  with local as (
    select s.id as sid, p.id as uid,
           (now() at time zone coalesce(nullif(p.timezone, ''), 'UTC'))::date as today,
           extract(hour from now() at time zone coalesce(nullif(p.timezone, ''), 'UTC'))::int as hour,
           split_part(coalesce(p.display_name, ''), ' ', 1) as first_name
    from public.push_subscriptions s
    join public.profiles p on p.id = s.user_id
  ),
  due as (
    select l.* from local l
    join public.push_subscriptions s on s.id = l.sid
    where l.hour >= 22
      and s.last_reminded_on is distinct from l.today
      and (select count(distinct sl.kind) from public.stop_log sl where sl.user_id = l.uid and sl.day = l.today) < 3
  ),
  claimed as (
    update public.push_subscriptions s set last_reminded_on = d.today
    from due d where s.id = d.sid
    returning s.id, s.endpoint, s.p256dh, s.auth, d.first_name
  )
  select c.id, c.endpoint, c.p256dh, c.auth, c.first_name
  from claimed c;
end;
$$;
revoke all on function public.claim_push_reminders(text) from public;
grant execute on function public.claim_push_reminders(text) to anon, authenticated;
