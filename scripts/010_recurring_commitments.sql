-- Additive migration; apply explicitly in Supabase. Existing rhythms remain unchanged.
begin;
create table public.becoming_commitments (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 title text not null check (char_length(btrim(title)) between 1 and 160),
 category text not null check(category in ('sleep','work','care','transitions','recovery','intentions')),
 weekdays integer[] not null check(cardinality(weekdays) between 1 and 7 and weekdays <@ array[0,1,2,3,4,5,6] and array_position(weekdays,null) is null),
 start_minute integer not null check(start_minute between 0 and 1439),
 end_minute integer not null check(end_minute between 0 and 1439),
 effective_from date not null,
 fixed boolean not null default true,
 created_at timestamptz not null default now(),
 check(start_minute <> end_minute)
);
alter table public.becoming_commitments enable row level security;
revoke all on public.becoming_commitments from public,anon,authenticated;
grant select,delete on public.becoming_commitments to authenticated;
grant insert(user_id,title,category,weekdays,start_minute,end_minute,effective_from,fixed) on public.becoming_commitments to authenticated;
grant update(title,category,weekdays,start_minute,end_minute,effective_from,fixed) on public.becoming_commitments to authenticated;
create policy "Own commitments" on public.becoming_commitments for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create index becoming_commitments_owner on public.becoming_commitments(user_id);
commit;
