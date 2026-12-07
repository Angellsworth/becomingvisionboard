-- Requires migrations 010 and 012. Apply explicitly; existing rows retain their dates.
begin;
alter table public.becoming_commitments add column effective_until date;
alter table public.becoming_commitments add constraint becoming_commitments_valid_window
 check(effective_until is null or effective_until > effective_from);
-- Exclusive end date: an overnight occurrence beginning before the boundary may finish afterward.
-- Future exceptions are not silently discarded or reinterpreted: resolve them before splitting.
create function public.becoming_revise_commitment(
 p_id uuid,p_from date,p_title text,p_category text,p_weekdays integer[],
 p_start integer,p_end integer,p_fixed boolean
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare old_row public.becoming_commitments%rowtype; new_id uuid;
begin
 select * into old_row from public.becoming_commitments
 where id=p_id and user_id=(select auth.uid()) for update;
 if not found then raise exception 'Commitment unavailable'; end if;
 if old_row.effective_until is not null or p_from is null or p_from<=old_row.effective_from
 or p_from < current_date - 1 then raise exception 'Choose a future date after the original start'; end if;
 if exists(select 1 from public.becoming_commitment_exceptions
 where commitment_id=p_id and occurrence_date>=p_from) then
 raise exception 'Restore future exceptions before changing the series'; end if;
 update public.becoming_commitments set effective_until=p_from where id=p_id;
 insert into public.becoming_commitments(user_id,title,category,weekdays,start_minute,end_minute,effective_from,fixed)
 values(old_row.user_id,p_title,p_category,p_weekdays,p_start,p_end,p_from,p_fixed)
 returning id into new_id;
 return new_id;
end;
$$;
grant update(effective_until) on public.becoming_commitments to authenticated;
revoke all on function public.becoming_revise_commitment(uuid,date,text,text,integer[],integer,integer,boolean) from public,anon,authenticated;
grant execute on function public.becoming_revise_commitment(uuid,date,text,text,integer[],integer,integer,boolean) to authenticated;
commit;
