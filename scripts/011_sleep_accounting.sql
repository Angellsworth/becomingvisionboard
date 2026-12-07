begin;
create table public.becoming_sleep_log (
 user_id uuid not null references auth.users(id) on delete cascade,
 night_ending date not null,
 budget_minutes integer not null check(budget_minutes between 0 and 1440),
 actual_minutes integer not null check(actual_minutes between 0 and 1440),
 recorded_at timestamptz not null default now(),
 primary key(user_id,night_ending)
);
alter table public.becoming_sleep_log enable row level security;
revoke all on public.becoming_sleep_log from public,anon,authenticated;
grant select,delete on public.becoming_sleep_log to authenticated;
grant insert(user_id,night_ending,budget_minutes,actual_minutes) on public.becoming_sleep_log to authenticated;
grant update(actual_minutes) on public.becoming_sleep_log to authenticated;
create policy "Own sleep records" on public.becoming_sleep_log for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
commit;
