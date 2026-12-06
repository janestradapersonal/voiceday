-- VoiceDay — home-screen widget (e.g. Scriptable on iPhone).
-- Each user can create one secret widget token. Only its SHA-256 hash is stored.
-- The widget endpoint has no session, so it calls widget_status(), which returns
-- ONLY the first name, timezone and the dates with activity (never diary content).

create table public.widget_tokens (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
alter table public.widget_tokens enable row level security;
create policy "own rows select" on public.widget_tokens for select using (user_id = auth.uid());
create policy "own rows insert" on public.widget_tokens for insert with check (user_id = auth.uid());
create policy "own rows update" on public.widget_tokens for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows delete" on public.widget_tokens for delete using (user_id = auth.uid());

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
    'dates', coalesce((
      select jsonb_agg(distinct d order by d)
      from (
        select s.session_date as d from public.daily_sessions s
          where s.user_id = v_user and s.session_date >= v_since
            and (s.word_done or s.expression_done or s.review_done or s.mistake_done)
        union
        select e.entry_date from public.diary_entries e
          where e.user_id = v_user and e.entry_date >= v_since
        union
        select c.for_date from public.challenges c
          where c.user_id = v_user and c.status = 'done' and c.for_date >= v_since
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
