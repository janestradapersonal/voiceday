-- VoiceDay — evening push reminders ("2 hours left to keep your streak").
-- Each device that turns reminders on stores its Web Push subscription here.
-- An hourly job calls /api/cron/reminders, which calls claim_push_reminders() with a
-- secret. Only the SHA-256 hash of that secret lives in the database.

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  last_reminded_on date
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
create policy "own rows select" on public.push_subscriptions for select using (user_id = auth.uid());
create policy "own rows insert" on public.push_subscriptions for insert with check (user_id = auth.uid());
create policy "own rows update" on public.push_subscriptions for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.push_subscriptions for delete using (user_id = auth.uid());

-- Returns (and marks as reminded) the devices whose owner has not done today's practice
-- and for whom it is 22:00 or later in their own time zone. At most once per day per device.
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
      and not exists (
        select 1 from public.practice_sessions ps
        where ps.user_id = l.uid and ps.session_date = l.today and ps.status = 'completed'
      )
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

-- Removes a device whose push subscription has expired (the push service answered 404/410).
create or replace function public.drop_push_subscription(p_secret text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_secret is null
     or encode(extensions.digest(p_secret, 'sha256'), 'hex') <> '77ebdae7f4f4a142130c74295673b684d9457592ceff93315afdb9462ab50b2e' then
    raise exception 'forbidden';
  end if;
  delete from public.push_subscriptions where id = p_id;
end;
$$;

revoke all on function public.claim_push_reminders(text) from public;
revoke all on function public.drop_push_subscription(text, uuid) from public;
grant execute on function public.claim_push_reminders(text) to anon, authenticated;
grant execute on function public.drop_push_subscription(text, uuid) to anon, authenticated;
