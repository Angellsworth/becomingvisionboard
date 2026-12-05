begin;
-- Stop rather than silently repair or delete historical records.
lock table public.practices, public.practice_completions in share row exclusive mode;
do $$
begin
  if exists (
    select 1 from public.practice_completions c
    left join public.practices p on p.id = c.practice_id
    where p.id is null or p.user_id is distinct from c.user_id
  ) then
    raise exception 'Practice ownership mismatch: review existing records before migration.';
  end if;
end $$;

-- Keep the original foreign key so existing PostgREST relationship names
-- remain available. A restrictive policy also protects direct API writes.
drop policy if exists practice_completions_parent_owner on public.practice_completions;
create policy practice_completions_parent_owner
on public.practice_completions as restrictive for all to authenticated
using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.practices p
    where p.id = practice_completions.practice_id
      and p.user_id = practice_completions.user_id
  )
)
with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.practices p
    where p.id = practice_completions.practice_id
      and p.user_id = practice_completions.user_id
  )
);

-- Enforce the invariant even for privileged imports and concurrent writes.
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.practices'::regclass and conname = 'practices_id_user_unique') then
    alter table public.practices add constraint practices_id_user_unique unique (id,user_id);
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.practice_completions'::regclass and conname = 'practice_completions_parent_owner_fk') then
    alter table public.practice_completions add constraint practice_completions_parent_owner_fk foreign key (practice_id,user_id) references public.practices(id,user_id) on delete cascade;
  end if;
end $$;
commit;
