-- StewardFlow — Module 1: Row-Level Security. This is the tenant-isolation
-- boundary — every table added by future modules must follow this exact
-- pattern: enable RLS, grant platform_users full access, scope organization
-- users strictly to their own organization_id via has_org_role()/is_org_member().

alter table public.platform_users enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_users enable row level security;
alter table public.organization_settings enable row level security;
alter table public.audit_logs enable row level security;

-- ---------------------------------------------------------------------------
-- platform_users
-- ---------------------------------------------------------------------------
create policy platform_users_select on public.platform_users
  for select
  using (public.is_platform_user());

create policy platform_users_owner_manage on public.platform_users
  for all
  using (public.current_platform_role() = 'platform_owner')
  with check (public.current_platform_role() = 'platform_owner');

-- ---------------------------------------------------------------------------
-- organizations
-- ---------------------------------------------------------------------------
create policy organizations_platform_full_access on public.organizations
  for all
  using (public.is_platform_user())
  with check (public.is_platform_user());

create policy organizations_members_select_own on public.organizations
  for select
  using (public.is_org_member(id));

-- ---------------------------------------------------------------------------
-- organization_users
-- ---------------------------------------------------------------------------
create policy organization_users_platform_full_access on public.organization_users
  for all
  using (public.is_platform_user())
  with check (public.is_platform_user());

create policy organization_users_admin_manage_own_org on public.organization_users
  for all
  using (public.has_org_role(organization_id, array['administrator']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

create policy organization_users_select_own_membership on public.organization_users
  for select
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- organization_settings
-- ---------------------------------------------------------------------------
create policy organization_settings_platform_full_access on public.organization_settings
  for all
  using (public.is_platform_user())
  with check (public.is_platform_user());

create policy organization_settings_admin_manage on public.organization_settings
  for all
  using (public.has_org_role(organization_id, array['administrator']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

-- ---------------------------------------------------------------------------
-- audit_logs — select only; writes happen exclusively through
-- public.log_audit_event(), which runs SECURITY DEFINER and bypasses RLS
-- as the table owner. No insert/update/delete policy exists for any
-- client role, so direct client writes are always denied.
-- ---------------------------------------------------------------------------
create policy audit_logs_platform_select on public.audit_logs
  for select
  using (public.is_platform_user());

create policy audit_logs_org_admin_select on public.audit_logs
  for select
  using (
    organization_id is not null
    and public.has_org_role(organization_id, array['administrator']::public.organization_role[])
  );
