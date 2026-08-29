-- pgTAP tests for Modules 2-6 (Contributors, Campaigns, Commitments,
-- Transactions/Receipts, Communications): tenant isolation on the new
-- tables, the one-active-commitment-per-campaign guarantee, and the
-- confirmed-transaction immutability trigger. Run with:
--   supabase test db

create extension if not exists pgtap with schema extensions;

begin;

select plan(11);

-- ---------------------------------------------------------------------------
-- Fixtures
-- ---------------------------------------------------------------------------
insert into public.organizations (id, name, slug, contact_email, status)
values
  ('11111111-1111-1111-1111-111111111111', 'Org A', 'org-a-fin', 'a@example.com', 'active'),
  ('22222222-2222-2222-2222-222222222222', 'Org B', 'org-b-fin', 'b@example.com', 'active');

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  is_super_admin, confirmation_token, recovery_token
)
values
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab', 'authenticated', 'authenticated',
   'org-a-fin-admin@test.local', crypt('password123', gen_salt('bf')), now(), now(), now(), '{}', '{}', false, '', '');

insert into public.organization_users (organization_id, user_id, role, first_name, last_name)
values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab', 'administrator', 'Admin', 'A');

-- Required by generate_receipt_number(), which the confirmed-transaction
-- trigger below calls to mint a receipt number.
insert into public.organization_settings (organization_id)
values
  ('11111111-1111-1111-1111-111111111111'),
  ('22222222-2222-2222-2222-222222222222');

insert into public.contributor_types (id, organization_id, name)
values
  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Individual'),
  ('44444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222', 'Individual');

insert into public.contributors (id, organization_id, contributor_type_id, display_name)
values
  ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111',
   '33333333-3333-3333-3333-333333333333', 'Jane Doe'),
  ('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222',
   '44444444-4444-4444-4444-444444444444', 'John Roe');

insert into public.campaigns (id, organization_id, name, currency, start_date, status)
values
  ('77777777-7777-7777-7777-777777777777', '11111111-1111-1111-1111-111111111111',
   'Building Fund', 'USD', current_date, 'active'),
  ('88888888-8888-8888-8888-888888888888', '22222222-2222-2222-2222-222222222222',
   'Org B Campaign', 'USD', current_date, 'active');

insert into public.commitments (id, organization_id, campaign_id, contributor_id, pledged_amount, currency)
values (
  '99999999-9999-9999-9999-999999999999',
  '11111111-1111-1111-1111-111111111111',
  '77777777-7777-7777-7777-777777777777',
  '55555555-5555-5555-5555-555555555555',
  1000
);

-- ---------------------------------------------------------------------------
-- One active commitment per contributor+campaign is a DB-level guarantee.
-- ---------------------------------------------------------------------------
select throws_ok(
  $$ insert into public.commitments (organization_id, campaign_id, contributor_id, pledged_amount, currency)
     values ('11111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777',
             '55555555-5555-5555-5555-555555555555', 500, 'USD') $$,
  'A contributor cannot have two active commitments on the same campaign'
);

-- ---------------------------------------------------------------------------
-- Confirmed transaction immutability.
-- ---------------------------------------------------------------------------
insert into public.transactions (
  id, organization_id, campaign_id, commitment_id, contributor_id,
  amount, currency, payment_method, status, transaction_date, confirmed_by, confirmed_at
) values (
  'aaaaaaaa-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  '77777777-7777-7777-7777-777777777777',
  '99999999-9999-9999-9999-999999999999',
  '55555555-5555-5555-5555-555555555555',
  400, 'USD', 'cash', 'confirmed', current_date,
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab', now()
);

select is(
  (select count(*)::int from public.receipts where transaction_id = 'aaaaaaaa-1111-1111-1111-111111111111'),
  1,
  'confirming a transaction automatically generates exactly one receipt'
);

select throws_ok(
  $$ update public.transactions set amount = 999
     where id = 'aaaaaaaa-1111-1111-1111-111111111111' $$,
  'a confirmed transaction can never be updated (immutability trigger)'
);

-- ---------------------------------------------------------------------------
-- Org A member sees only Org A's rows on every new table.
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab","role":"authenticated"}';

select is(
  (select count(*)::int from public.contributors),
  1,
  'org_a administrator sees only org_a contributors'
);

select is(
  (select count(*)::int from public.campaigns),
  1,
  'org_a administrator sees only org_a campaigns'
);

select is(
  (select count(*)::int from public.commitments),
  1,
  'org_a administrator sees only org_a commitments'
);

select is(
  (select count(*)::int from public.transactions),
  1,
  'org_a administrator sees only org_a transactions'
);

select is(
  (select count(*)::int from public.receipts),
  1,
  'org_a administrator sees only org_a receipts'
);

-- ---------------------------------------------------------------------------
-- Derived views must actually be queryable as `authenticated` — a missing
-- GRANT here would silently break the dashboard, campaign/commitment
-- progress, and half the Reports module with a bare "permission denied"
-- that only ever surfaces at runtime, never at build time.
-- ---------------------------------------------------------------------------
select is(
  (select count(*)::int from public.campaign_progress),
  1,
  'org_a administrator can query campaign_progress and sees only org_a rows'
);

select is(
  (select count(*)::int from public.commitment_progress),
  1,
  'org_a administrator can query commitment_progress and sees only org_a rows'
);

select is(
  (select count(*)::int from public.contributor_summary),
  1,
  'org_a administrator can query contributor_summary and sees only org_a rows'
);

select * from finish();

rollback;
