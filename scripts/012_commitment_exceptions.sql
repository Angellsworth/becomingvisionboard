begin;
create table public.becoming_commitment_exceptions(
 commitment_id uuid not null references public.becoming_commitments(id) on delete cascade,
 occurrence_date date not null,
 skipped boolean not null default false,
 start_minute integer not null check(start_minute between 0 and 1439),
 end_minute integer not null check(end_minute between 0 and 1439),
 primary key(commitment_id,occurrence_date),
 check(start_minute<>end_minute)
);
alter table public.becoming_commitment_exceptions enable row level security;
revoke all on public.becoming_commitment_exceptions from public,anon,authenticated;
grant select,insert,update,delete on public.becoming_commitment_exceptions to authenticated;
create policy "Own commitment exceptions" on public.becoming_commitment_exceptions for all to authenticated
 using(exists(select 1 from public.becoming_commitments c where c.id=commitment_id and c.user_id=(select auth.uid())))
 with check(exists(select 1 from public.becoming_commitments c where c.id=commitment_id and c.user_id=(select auth.uid())));
commit;
