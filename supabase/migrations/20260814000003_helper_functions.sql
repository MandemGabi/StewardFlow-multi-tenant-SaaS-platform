-- StewardFlow — Module 1: RLS helper functions, audit logging, and the
-- dual-role guard ("platform users never perform organization operations,
-- and organization users never access platform management features").
--
-- All SECURITY DEFINER functions pin search_path to prevent hijacking via
-- a maliciously created object earlier in a caller-controlled search path.

-- ---------------------------------------------------------------------------
-- RLS helpers — read-only, safe to expose to authenticated clients.
-- SECURITY DEFINER so they can read platform_users / organization_users
-- without recursing back through those tables' own RLS policies.
-- ---------------------------------------------------------------------------
create function public.is_platform_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.platform_users
    where id = auth.uid() and is_active = true
  );
$$;

create function public.current_platform_role()
returns public.platform_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.platform_users
  where id = auth.uid() and is_active = true;
$$;

create function public.is_org_member(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_users
    where organization_id = p_org_id and user_id = auth.uid() and is_active = true
  );
$$;

create function public.current_org_role(p_org_id uuid)
returns public.organization_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.organization_users
  where organization_id = p_org_id and user_id = auth.uid() and is_active = true;
$$;

create function public.has_org_role(p_org_id uuid, p_roles public.organization_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_users
    where organization_id = p_org_id
      and user_id = auth.uid()
      and is_active = true
      and role = any (p_roles)
  );
$$;

grant execute on function public.is_platform_user() to authenticated;
grant execute on function public.current_platform_role() to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.current_org_role(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.organization_role[]) to authenticated;

-- ---------------------------------------------------------------------------
-- Audit logging — insert-only, callable exclusively by trigger functions
-- below. EXECUTE is explicitly revoked from client roles so no client can
-- forge an audit entry with an arbitrary organization_id or payload.
-- ---------------------------------------------------------------------------
create function public.log_audit_event(
  p_organization_id uuid,
  p_action text,
  p_entity_type text,
  p_entity_id uuid,
  p_before jsonb,
  p_after jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.audit_logs (organization_id, actor_user_id, action, entity_type, entity_id, before, after)
  values (p_organization_id, auth.uid(), p_action, p_entity_type, p_entity_id, p_before, p_after)
  returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.log_audit_event(uuid, text, text, uuid, jsonb, jsonb) from public;
revoke execute on function public.log_audit_event(uuid, text, text, uuid, jsonb, jsonb) from anon, authenticated;

-- Generic audit trigger, reused by every future module's tables. Requires
-- the table to have an `id` primary key; reads `organization_id` from the
-- row when present, or falls back to the row's own id for `organizations`.
create function public.tg_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_entity_id uuid;
  v_before jsonb;
  v_after jsonb;
begin
  if tg_op = 'DELETE' then
    v_before := to_jsonb(old);
    v_after := null;
    v_entity_id := old.id;
  elsif tg_op = 'UPDATE' then
    v_before := to_jsonb(old);
    v_after := to_jsonb(new);
    v_entity_id := new.id;
  else
    v_before := null;
    v_after := to_jsonb(new);
    v_entity_id := new.id;
  end if;

  if tg_table_name = 'organizations' then
    v_org_id := v_entity_id;
  else
    v_org_id := coalesce(
      (v_after ->> 'organization_id')::uuid,
      (v_before ->> 'organization_id')::uuid
    );
  end if;

  perform public.log_audit_event(v_org_id, tg_op, tg_table_name, v_entity_id, v_before, v_after);
  return coalesce(new, old);
end;
$$;

revoke execute on function public.tg_audit_log() from public;
revoke execute on function public.tg_audit_log() from anon, authenticated;

-- ---------------------------------------------------------------------------
-- updated_at maintenance, reused by every mutable table.
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Dual-role guard: a user is either a platform user or an organization
-- user, never both.
-- ---------------------------------------------------------------------------
create function public.prevent_dual_role_org_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.platform_users where id = new.user_id) then
    raise exception 'User % is a platform user and cannot also be an organization user', new.user_id;
  end if;
  return new;
end;
$$;

create function public.prevent_dual_role_platform_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.organization_users where user_id = new.id) then
    raise exception 'User % belongs to an organization and cannot also be a platform user', new.id;
  end if;
  return new;
end;
$$;
