create or replace function public.save_monthly_text_checked(p_year integer,p_month integer,p_field text,p_base text,p_next text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare u uuid := auth.uid(); old_value text;
begin
 if u is null then raise exception 'Sign in required'; end if;
 if p_month not between 1 and 12 or p_field not in ('direction','reflection') or p_field is null then raise exception 'Invalid field or month'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text || ':monthly:' || p_year::text || ':' || p_month::text,0));
 select case when p_field='direction' then direction else reflection end into old_value from public.monthly_collages where user_id=u and year=p_year and month=p_month for update;
 if old_value is not distinct from p_next then return true; end if;
 if old_value is distinct from p_base then return false; end if;
 if p_field='direction' then
 insert into public.monthly_collages(user_id,year,month,direction,updated_at) values(u,p_year,p_month,p_next,now())
 on conflict(user_id,year,month) do update set direction=excluded.direction,updated_at=excluded.updated_at;
 else
 insert into public.monthly_collages(user_id,year,month,reflection,updated_at) values(u,p_year,p_month,p_next,now())
 on conflict(user_id,year,month) do update set reflection=excluded.reflection,updated_at=excluded.updated_at;
 end if;
 return true;
end $$;
revoke execute on function public.save_monthly_text_checked(integer,integer,text,text,text) from public,anon;
grant execute on function public.save_monthly_text_checked(integer,integer,text,text,text) to authenticated;
