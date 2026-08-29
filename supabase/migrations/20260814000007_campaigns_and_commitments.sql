-- StewardFlow — Module 3 & 4: Campaigns and Commitments.
-- Campaign totals are never stored — see the derived views in
-- 20260814000009_financial_views.sql. Commitments enforce "one active
-- commitment per contributor per campaign" via a partial unique index,
-- a database-level guarantee, not just an application-level check.

create type public.campaign_status as enum ('draft', 'active', 'completed', 'cancelled');
create type public.commitment_status as enum ('active', 'completed', 'cancelled');

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 200),
  description text,
  goal_amount numeric(14, 2) check (goal_amount is null or goal_amount > 0),
  currency text not null check (char_length(currency) = 3),
  start_date date not null,
  end_date date,
  status public.campaign_status not null default 'draft',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

create index campaigns_org_idx on public.campaigns (organization_id);
create index campaigns_org_status_idx on public.campaigns (organization_id, status);

create table public.commitments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete restrict,
  contributor_id uuid not null references public.contributors (id) on delete restrict,
  pledged_amount numeric(14, 2) not null check (pledged_amount > 0),
  currency text not null check (char_length(currency) = 3),
  status public.commitment_status not null default 'active',
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.commitments is
  'A contributor''s pledge toward a campaign. Outstanding balance is always derived from confirmed transactions (commitment_progress view), never stored here.';

-- The database-level guarantee behind "may only maintain one active
-- commitment per campaign": a second active commitment for the same
-- contributor+campaign simply cannot be inserted.
create unique index commitments_one_active_per_contributor_campaign
  on public.commitments (contributor_id, campaign_id)
  where (status = 'active');

create index commitments_org_idx on public.commitments (organization_id);
create index commitments_campaign_idx on public.commitments (campaign_id);
create index commitments_contributor_idx on public.commitments (contributor_id);

create trigger set_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

create trigger set_updated_at
  before update on public.commitments
  for each row execute function public.set_updated_at();

create trigger audit_campaigns
  after insert or update or delete on public.campaigns
  for each row execute function public.tg_audit_log();

create trigger audit_commitments
  after insert or update or delete on public.commitments
  for each row execute function public.tg_audit_log();

alter table public.campaigns enable row level security;
alter table public.commitments enable row level security;

-- Platform staff are read-only on org-owned business data (support
-- diagnostics only) — platform users must never perform organization
-- operations, so there is no platform write policy on this table.
create policy campaigns_platform_select on public.campaigns
  for select
  using (public.is_platform_user());

create policy campaigns_members_select on public.campaigns
  for select
  using (public.is_org_member(organization_id));

create policy campaigns_write on public.campaigns
  for insert
  with check (
    public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  );

create policy campaigns_update on public.campaigns
  for update
  using (
    public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  )
  with check (
    public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  );

create policy commitments_platform_select on public.commitments
  for select
  using (public.is_platform_user());

create policy commitments_members_select on public.commitments
  for select
  using (public.is_org_member(organization_id));

create policy commitments_write on public.commitments
  for insert
  with check (
    public.has_org_role(
      organization_id,
      array['administrator', 'finance_officer', 'data_entry_clerk']::public.organization_role[]
    )
  );

create policy commitments_update on public.commitments
  for update
  using (
    public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  )
  with check (
    public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  );
