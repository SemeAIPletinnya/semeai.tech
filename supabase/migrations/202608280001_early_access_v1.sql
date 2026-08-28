-- SemeAI Early Access V1
-- Authenticated request != owner-granted product entitlement.
-- Product access is not SaC/PoR/Gate release authority.

create table if not exists public.early_access_requests (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_key text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined', 'revoked')),
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  decided_at timestamptz,
  primary key (user_id, product_key),
  constraint early_access_requests_product_key_v1
    check (product_key in ('narthex-repository-worlds'))
);

create table if not exists public.product_entitlements (
  user_id uuid not null,
  product_key text not null,
  status text not null default 'active'
    check (status in ('active', 'revoked')),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (user_id, product_key),
  foreign key (user_id, product_key)
    references public.early_access_requests (user_id, product_key)
    on delete cascade,
  constraint product_entitlements_state_consistent
    check (
      (status = 'active' and revoked_at is null)
      or
      (status = 'revoked' and revoked_at is not null)
    )
);

comment on table public.early_access_requests is
  'Authenticated interest in a bounded product; never access authority.';
comment on table public.product_entitlements is
  'Owner-admitted product access; never SaC/PoR/Gate release authority.';

alter table public.early_access_requests enable row level security;
alter table public.product_entitlements enable row level security;

drop policy if exists early_access_requests_select_own_or_admin
  on public.early_access_requests;
create policy early_access_requests_select_own_or_admin
  on public.early_access_requests
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (select private.is_semeai_admin())
  );

drop policy if exists product_entitlements_select_own_or_admin
  on public.product_entitlements;
create policy product_entitlements_select_own_or_admin
  on public.product_entitlements
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (select private.is_semeai_admin())
  );

revoke all on public.early_access_requests from public, anon, authenticated;
revoke all on public.product_entitlements from public, anon, authenticated;

grant select on public.early_access_requests to authenticated;
grant select on public.product_entitlements to authenticated;

create or replace function public.request_early_access(
  requested_product_key text
)
returns public.early_access_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid;
  normalized_key text;
  result_row public.early_access_requests;
begin
  caller_id := (select auth.uid());
  normalized_key := lower(btrim(requested_product_key));

  if caller_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if normalized_key <> 'narthex-repository-worlds' then
    raise exception 'Unknown early-access product'
      using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.registrations registration
    where registration.user_id = caller_id
  ) then
    raise exception 'Registration synchronization is not available'
      using errcode = '55000';
  end if;

  insert into public.early_access_requests (user_id, product_key)
  values (caller_id, normalized_key)
  on conflict (user_id, product_key) do nothing;

  select request.*
  into result_row
  from public.early_access_requests request
  where request.user_id = caller_id
    and request.product_key = normalized_key;

  return result_row;
end;
$$;

revoke all on function public.request_early_access(text)
  from public, anon, authenticated;
grant execute on function public.request_early_access(text)
  to authenticated;

create or replace function public.set_early_access_decision(
  target_user_id uuid,
  target_product_key text,
  target_status text
)
returns table (
  user_id uuid,
  product_key text,
  request_status text,
  entitlement_status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid;
  normalized_key text;
  normalized_status text;
  current_status text;
  affected_rows integer;
begin
  caller_id := (select auth.uid());
  normalized_key := lower(btrim(target_product_key));
  normalized_status := lower(btrim(target_status));

  if caller_id is null
     or not (select private.is_semeai_admin()) then
    raise exception 'Owner authorization required'
      using errcode = '42501';
  end if;

  if normalized_key <> 'narthex-repository-worlds' then
    raise exception 'Unknown early-access product'
      using errcode = '22023';
  end if;

  if normalized_status not in ('approved', 'declined', 'revoked') then
    raise exception 'Unsupported early-access decision'
      using errcode = '22023';
  end if;

  select request.status
  into current_status
  from public.early_access_requests request
  where request.user_id = target_user_id
    and request.product_key = normalized_key
  for update;

  if not found then
    raise exception 'Early-access request not found'
      using errcode = 'P0002';
  end if;

  if normalized_status <> current_status then
    if normalized_status = 'approved'
       and current_status in ('pending', 'declined', 'revoked') then
      null;
    elsif normalized_status = 'declined'
       and current_status = 'pending' then
      null;
    elsif normalized_status = 'revoked'
       and current_status = 'approved' then
      null;
    else
      raise exception 'Invalid early-access state transition'
        using errcode = '22023';
    end if;

    update public.early_access_requests request
    set status = normalized_status,
        updated_at = now(),
        decided_at = now()
    where request.user_id = target_user_id
      and request.product_key = normalized_key;

    if normalized_status = 'approved' then
      insert into public.product_entitlements (
        user_id,
        product_key,
        status,
        granted_at,
        revoked_at
      )
      values (
        target_user_id,
        normalized_key,
        'active',
        now(),
        null
      )
      on conflict on constraint product_entitlements_pkey do update
      set status = 'active',
          granted_at = excluded.granted_at,
          revoked_at = null;
    elsif normalized_status = 'revoked' then
      update public.product_entitlements entitlement
      set status = 'revoked',
          revoked_at = now()
      where entitlement.user_id = target_user_id
        and entitlement.product_key = normalized_key
        and entitlement.status = 'active';

      get diagnostics affected_rows = row_count;
      if affected_rows <> 1 then
        raise exception 'Active entitlement not found'
          using errcode = '23514';
      end if;
    end if;
  end if;

  return query
  select
    request.user_id,
    request.product_key,
    request.status,
    entitlement.status
  from public.early_access_requests request
  left join public.product_entitlements entitlement
    on entitlement.user_id = request.user_id
   and entitlement.product_key = request.product_key
  where request.user_id = target_user_id
    and request.product_key = normalized_key;
end;
$$;

revoke all on function public.set_early_access_decision(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.set_early_access_decision(uuid, text, text)
  to authenticated;
