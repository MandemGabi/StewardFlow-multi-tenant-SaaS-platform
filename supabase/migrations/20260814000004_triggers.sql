-- StewardFlow — Module 1: wire up updated_at, audit, and dual-role triggers.

create trigger set_updated_at
  before update on public.platform_users
  for each row execute function public.set_updated_at();

create trigger set_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();

create trigger set_updated_at
  before update on public.organization_users
  for each row execute function public.set_updated_at();

create trigger set_updated_at
  before update on public.organization_settings
  for each row execute function public.set_updated_at();

create trigger audit_organizations
  after insert or update or delete on public.organizations
  for each row execute function public.tg_audit_log();

create trigger audit_organization_users
  after insert or update or delete on public.organization_users
  for each row execute function public.tg_audit_log();

create trigger prevent_dual_role_org_user
  before insert on public.organization_users
  for each row execute function public.prevent_dual_role_org_user();

create trigger prevent_dual_role_platform_user
  before insert on public.platform_users
  for each row execute function public.prevent_dual_role_platform_user();
