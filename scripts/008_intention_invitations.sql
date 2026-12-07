-- Apply only after review and explicit approval.
begin;
create table public.becoming_intention_invites (
 id uuid primary key default gen_random_uuid(),
 intention_id uuid not null references public.becoming_intentions(id) on delete cascade,
 invited_email text not null,
 recipient_id uuid references auth.users(id) on delete cascade,
 token uuid unique not null default gen_random_uuid(),
 state text not null default 'pending' check(state in ('pending','accepted','declined','revoked','left')),
 expires_at timestamptz not null default now()+interval '7 days',
 created_at timestamptz not null default now()
);
alter table public.becoming_intention_invites enable row level security;
revoke all on public.becoming_intention_invites from public,anon,authenticated;
create index on public.becoming_intention_invites(intention_id);
create index on public.becoming_intention_invites(recipient_id);
create unique index on public.becoming_intention_invites(intention_id,invited_email) where state in ('pending','accepted');

create function public.becoming_invite_intention(p_intention uuid,p_email text)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_email text:=lower(trim(p_email)); v_token uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.becoming_intentions where id=p_intention and user_id=auth.uid()) then raise exception 'Intention unavailable'; end if;
 if v_email is null or length(v_email)>254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Enter a valid email'; end if;
 perform 1 from public.becoming_intentions where id=p_intention and user_id=auth.uid() for update;
 if not found then raise exception 'Intention unavailable'; end if;
 update public.becoming_intention_invites set state='revoked' where intention_id=p_intention and state='pending' and expires_at<=now();
 if (select count(*) from public.becoming_intention_invites where intention_id=p_intention and state in ('pending','accepted'))>=30 then raise exception 'Invitation limit reached'; end if;
 if exists(select 1 from auth.users where id=auth.uid() and lower(email)=v_email) then raise exception 'Choose another person'; end if;
 insert into public.becoming_intention_invites(intention_id,invited_email) values(p_intention,v_email) returning token into v_token;
 return v_token;
end; $$;

create function public.becoming_answer_invite(p_token uuid,p_accept boolean)
returns void language plpgsql security definer set search_path='' as $$
declare v_email text; v_id uuid;
begin
 select lower(email) into v_email from auth.users where id=auth.uid() and email_confirmed_at is not null;
 if v_email is null or p_accept is null then raise exception 'Invitation unavailable'; end if;
 update public.becoming_intention_invites
 set state=case when p_accept then 'accepted' else 'declined' end,recipient_id=auth.uid()
 where token=p_token and invited_email=v_email and state='pending' and expires_at>now()
 returning id into v_id;
 if v_id is null then raise exception 'Invitation unavailable'; end if;
end; $$;

create function public.becoming_owned_invites(p_intention uuid)
returns table(id uuid, invited_email text, state text, expires_at timestamptz)
language sql stable security definer set search_path='' as $$
 select v.id,v.invited_email,v.state,v.expires_at from public.becoming_intention_invites v
 join public.becoming_intentions i on i.id=v.intention_id
 where i.id=p_intention and i.user_id=auth.uid() order by v.created_at desc;
$$;

create function public.becoming_shared_intentions()
returns table(invitation_id uuid,title text,period text,period_start date,completed boolean)
language sql stable security definer set search_path='' as $$
 select v.id,i.title,i.period,i.period_start,i.completed from public.becoming_intention_invites v
 join public.becoming_intentions i on i.id=v.intention_id
 where v.recipient_id=auth.uid() and v.state='accepted' order by v.created_at desc;
$$;

create function public.becoming_end_invite(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 update public.becoming_intention_invites v set state=case when i.user_id=auth.uid() then 'revoked' else 'left' end
 from public.becoming_intentions i where v.id=p_id and i.id=v.intention_id
 and ((i.user_id=auth.uid() and v.state in ('pending','accepted')) or (v.recipient_id=auth.uid() and v.state='accepted'));
 if not found then raise exception 'Invitation unavailable'; end if;
end; $$;

revoke all on function public.becoming_invite_intention(uuid,text),public.becoming_answer_invite(uuid,boolean),public.becoming_owned_invites(uuid),public.becoming_shared_intentions(),public.becoming_end_invite(uuid) from public,anon,authenticated;
grant execute on function public.becoming_invite_intention(uuid,text),public.becoming_answer_invite(uuid,boolean),public.becoming_owned_invites(uuid),public.becoming_shared_intentions(),public.becoming_end_invite(uuid) to authenticated;
commit;
