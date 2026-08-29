-- StewardFlow — Module 1: core multi-tenant tables.
-- Every business table added by later modules must carry organization_id
-- and follow the RLS pattern established in 20260814000005_rls_policies.sql.

-- ---------------------------------------------------------------------------
-- platform_users — FMG Media staff who operate the Platform Console.
-- ---------------------------------------------------------------------------
create table public.platform_users (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.platform_role not null default 'platform_support',
  first_name text not null check (char_length(first_name) between 1 and 100),
  last_name text not null check (char_length(last_name) between 1 and 100),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.platform_users is
  'FMG Media staff. Never has an organization_id — platform users operate across all organizations via the Platform Console only.';

-- ---------------------------------------------------------------------------
-- organizations — one row per customer tenant. Never hard-deleted.
-- ---------------------------------------------------------------------------
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status public.organization_status not null default 'trial',
  subscription_plan text not null default 'trial',
  subscription_status text not null default 'trialing',
  timezone text not null default 'UTC',
  currency text not null default 'USD' check (char_length(currency) = 3),
  contact_email text not null,
  contact_phone text,
  branding jsonb not null default '{}'::jsonb,
  created_by uuid references public.platform_users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.organizations is
  'One row per tenant. status drives portal access lifecycle; rows are never deleted, only transitioned to cancelled.';
comment on column public.organizations.branding is
  'Shape: { logoUrl, primaryColor, secondaryColor, receiptFooter }. Validated in the app layer by organizationBrandingSchema.';

create index organizations_status_idx on public.organizations (status);

-- ---------------------------------------------------------------------------
-- organization_users — membership + role of an auth user inside an org.
-- A user may belong to multiple organizations, but never to both this
-- table and platform_users (enforced by trigger in 0003_helper_functions).
-- ---------------------------------------------------------------------------
create table public.organization_users (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.organization_role not null default 'viewer',
  first_name text not null check (char_length(first_name) between 1 and 100),
  last_name text not null check (char_length(last_name) between 1 and 100),
  is_active boolean not null default true,
  invited_by uuid references auth.users (id) on delete set null,
  invited_at timestamptz not null default now(),
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index organization_users_org_idx on public.organization_users (organization_id);
create index organization_users_user_idx on public.organization_users (user_id);

-- ---------------------------------------------------------------------------
-- organization_settings — one row per org, org-editable configuration.
-- ---------------------------------------------------------------------------
create table public.organization_settings (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  receipt_prefix text not null default 'RCPT' check (char_length(receipt_prefix) between 1 and 10),
  default_currency text not null default 'USD' check (char_length(default_currency) = 3),
  fiscal_year_start_month smallint not null default 1 check (fiscal_year_start_month between 1 and 12),
  sms_provider jsonb not null default '{}'::jsonb,
  whatsapp_provider jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.organization_settings.sms_provider is
  'Shape: { provider, senderId, apiKey, apiSecret }. Secrets should move to Vault in a later hardening pass.';

-- ---------------------------------------------------------------------------
-- audit_logs — append-only. Rows are written exclusively via
-- public.log_audit_event(), never inserted directly by client roles.
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete cascade,
  actor_user_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_org_created_idx on public.audit_logs (organization_id, created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
