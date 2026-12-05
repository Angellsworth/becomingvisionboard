-- Compare actual content atomically; unrelated monthly text changes do not conflict.
create or replace function public.save_annual_board_checked(p_year integer,p_base jsonb,p_next jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare u uuid := auth.uid(); old_value jsonb;
begin
 if u is null then raise exception 'Sign in required'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text || ':annual:' || p_year::text,0));
 select jsonb_build_object('theme',coalesce(theme,'Transformation'),'images',coalesce(images,'[]'::jsonb)) into old_value from public.annual_collages where user_id=u and year=p_year for update;
 old_value:=coalesce(old_value,'{"theme":"Transformation","images":[]}'::jsonb);
 if old_value=p_next then return true; end if;
 if old_value is distinct from p_base then return false; end if;
 insert into public.annual_collages(user_id,year,theme,images,updated_at) values(u,p_year,p_next->>'theme',p_next->'images',now())
 on conflict(user_id,year) do update set theme=excluded.theme,images=excluded.images,updated_at=excluded.updated_at;
 return true;
end $$;
create or replace function public.save_monthly_images_checked(p_year integer,p_month integer,p_base jsonb,p_next jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare u uuid := auth.uid(); old_value jsonb;
begin
 if u is null then raise exception 'Sign in required'; end if;
 if p_month not between 1 and 12 then raise exception 'Invalid month'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text || ':monthly:' || p_year::text || ':' || p_month::text,0));
 select coalesce(images,'[]'::jsonb) into old_value from public.monthly_collages where user_id=u and year=p_year and month=p_month for update;
 old_value:=coalesce(old_value,'[]'::jsonb);
 if old_value=p_next then return true; end if;
 if old_value is distinct from p_base then return false; end if;
 insert into public.monthly_collages(user_id,year,month,images,updated_at) values(u,p_year,p_month,p_next,now())
 on conflict(user_id,year,month) do update set images=excluded.images,updated_at=excluded.updated_at;
 return true;
end $$;
revoke execute on function public.save_annual_board_checked(integer,jsonb,jsonb) from public,anon;
revoke execute on function public.save_monthly_images_checked(integer,integer,jsonb,jsonb) from public,anon;
grant execute on function public.save_annual_board_checked(integer,jsonb,jsonb) to authenticated;
grant execute on function public.save_monthly_images_checked(integer,integer,jsonb,jsonb) to authenticated;
