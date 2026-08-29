-- StewardFlow — Module 2: Contributors.
-- contributor_types is org-scoped and configurable per the spec's requirement
-- that contributor categories never require a code change to extend.

create table public.contributor_types (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);

comment on column public.contributor_types.is_system is
  'True for the default types seeded at org creation (Individual, Family, ...). System types can be deactivated but not deleted or renamed by org staff.';

create index contributor_types_org_idx on public.contributor_types (organization_id);

create table public.contributors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contributor_type_id uuid not null references public.contributor_types (id) on delete restrict,
  display_name text not null check (char_length(display_name) between 1 and 200),
  first_name text,
  last_name text,
  email text,
  phone text,
  address text,
  is_anonymous boolean not null default false,
  is_active boolean not null default true,
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contributors_org_idx on public.contributors (organization_id);
create index contributors_org_type_idx on public.contributors (organization_id, contributor_type_id);
create index contributors_org_active_idx on public.contributors (organization_id, is_active);

create trigger set_updated_at
  before update on public.contributor_types
  for each row execute function public.set_updated_at();

create trigger set_updated_at
  before update on public.contributors
  for each row execute function public.set_updated_at();

create trigger audit_contributor_types
  after insert or update or delete on public.contributor_types
  for each row execute function public.tg_audit_log();

create trigger audit_contributors
  after insert or update or delete on public.contributors
  for each row execute function public.tg_audit_log();

alter table public.contributor_types enable row level security;
alter table public.contributors enable row level security;

-- Platform staff get read-only access to org-owned business data (support
-- diagnostics only) — per the spec, platform users must never perform
-- organization operations, so no platform write policy exists here.
create policy contributor_types_platform_select on public.contributor_types
  for select
  using (public.is_platform_user());

create policy contributor_types_members_select on public.contributor_types
  for select
  using (public.is_org_member(organization_id));

create policy contributor_types_admin_manage on public.contributor_types
  for insert
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

create policy contributor_types_admin_update on public.contributor_types
  for update
  using (public.has_org_role(organization_id, array['administrator']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

create policy contributors_platform_select on public.contributors
  for select
  using (public.is_platform_user());

create policy contributors_members_select on public.contributors
  for select
  using (public.is_org_member(organization_id));

create policy contributors_write on public.contributors
  for insert
  with check (
    public.has_org_role(
      organization_id,
      array['administrator', 'finance_officer', 'data_entry_clerk']::public.organization_role[]
    )
  );

create policy contributors_update on public.contributors
  for update
  using (
    public.has_org_role(
      organization_id,
      array['administrator', 'finance_officer', 'data_entry_clerk']::public.organization_role[]
    )
  )
  with check (
    public.has_org_role(
      organization_id,
      array['administrator', 'finance_officer', 'data_entry_clerk']::public.organization_role[]
    )
  );
