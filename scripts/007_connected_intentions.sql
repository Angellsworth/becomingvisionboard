-- Review and apply explicitly in Supabase; never auto-run at build time.
-- New table only. Existing boards, reflections, practices and profiles are unchanged.
begin;
create table if not exists public.becoming_intentions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period text not null check (period in ('year','month','week','day')),
  period_start date not null,
  title text not null check (length(trim(title)) between 1 and 300),
  parent_id uuid,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id,id),
  constraint becoming_intentions_parent_owner foreign key(user_id,parent_id)
    references public.becoming_intentions(user_id,id) on delete restrict,
  constraint becoming_intentions_no_self_parent check(parent_id is null or parent_id <> id),
  constraint becoming_intentions_period_start check (
    (period='year' and extract(month from period_start)=1 and extract(day from period_start)=1)
    or (period='month' and extract(day from period_start)=1)
    or (period='week' and extract(isodow from period_start)=1)
    or period='day'
  )
);
alter table public.becoming_intentions enable row level security;
revoke all on public.becoming_intentions from anon, public;
grant select, insert, update, delete on public.becoming_intentions to authenticated;
create policy "Read own intentions" on public.becoming_intentions for select to authenticated using ((select auth.uid())=user_id);
create policy "Insert own intentions" on public.becoming_intentions for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Update own intentions" on public.becoming_intentions for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "Delete own intentions" on public.becoming_intentions for delete to authenticated using ((select auth.uid())=user_id);
create index if not exists becoming_intentions_owner_period on public.becoming_intentions(user_id,period,period_start);
-- Strictly descending period hierarchy prevents cycles. Weeks belong to a month they overlap;
-- days may link to their containing week, month, or year.
create or replace function public.becoming_check_intention_parent()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare p public.becoming_intentions%rowtype;
begin
 if tg_op='UPDATE' then
   if new.user_id<>old.user_id or new.id<>old.id or new.period<>old.period or new.period_start<>old.period_start then
     raise exception 'Intention identity and period cannot be changed';
   end if;
 end if;
 if new.parent_id is null then return new; end if;
 select * into p from public.becoming_intentions where user_id=new.user_id and id=new.parent_id;
 if not found then raise exception 'Parent intention unavailable'; end if;
 if not (
   (p.period='year' and new.period<>'year' and new.period_start < (p.period_start+interval '1 year')::date
     and (case when new.period='week' then new.period_start+6 else new.period_start end)>=p.period_start)
   or (p.period='month' and new.period in ('week','day') and new.period_start < (p.period_start+interval '1 month')::date
     and (case when new.period='week' then new.period_start+6 else new.period_start end)>=p.period_start)
   or (p.period='week' and new.period='day' and new.period_start between p.period_start and p.period_start+6)
 ) then raise exception 'Choose an intention from an overlapping broader period'; end if;
 return new;
end;
$$;
create trigger becoming_intentions_parent_check before insert or update on public.becoming_intentions
for each row execute function public.becoming_check_intention_parent();
commit;
