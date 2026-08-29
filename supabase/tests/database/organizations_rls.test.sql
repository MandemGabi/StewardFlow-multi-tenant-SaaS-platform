-- RLS isolation tests for Module 1's tenant boundary. Run with:
--   supabase test db
--
-- Every future module MUST add an equivalent test file proving org A can
-- never see org B's rows and that role checks (administrator vs viewer,
-- platform vs organization) are enforced by the database, not just the UI.

create extension if not exists pgtap with schema extensions;

begin;

select plan(12);

-- ---------------------------------------------------------------------------
-- Fixtures (run as postgres, which bypasses RLS as the table owner)
-- ---------------------------------------------------------------------------
insert into public.organizations (id, name, slug, contact_email, status)
values
  ('11111111-1111-1111-1111-111111111111', 'Org A', 'org-a', 'a@example.com', 'active'),
  ('22222222-2222-2222-2222-222222222222', 'Org B', 'org-b', 'b@example.com', 'active');

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  is_super_admin, confirmation_token, recovery_token
)
values
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'authenticated', 'authenticated',
   'org-a-admin@test.local', crypt('password123', gen_salt('bf')), now(), now(), now(), '{}', '{}', false, '', ''),
  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'authenticated', 'authenticated',
   'org-a-viewer@test.local', crypt('password123', gen_salt('bf')), now(), now(), now(), '{}', '{}', false, '', ''),
  ('00000000-0000-0000-0000-000000000000', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'authenticated', 'authenticated',
   'platform-owner@test.local', crypt('password123', gen_salt('bf')), now(), now(), now(), '{}', '{}', false, '', '');

insert into public.organization_users (organization_id, user_id, role, first_name, last_name)
values
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'administrator', 'Admin', 'A'),
  ('11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'viewer', 'Viewer', 'A');

insert into public.organization_settings (organization_id)
values
  ('11111111-1111-1111-1111-111111111111'),
  ('22222222-2222-2222-2222-222222222222');

-- Dual-role guard: a platform user can never also become an organization
-- user (or vice versa). Insert the platform_users row first, then prove
-- the organization_users trigger rejects reusing that same id.
insert into public.platform_users (id, role, first_name, last_name)
values ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'platform_owner', 'Platform', 'Owner');

select throws_ok(
  $$ insert into public.organization_users (organization_id, user_id, role, first_name, last_name)
     values ('11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'viewer', 'X', 'Y') $$,
  'A platform user cannot also become an organization user'
);

-- ---------------------------------------------------------------------------
-- Org A Administrator
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated"}';

select is(
  (select count(*)::int from public.organizations),
  1,
  'org_a administrator sees exactly one organization (their own)'
);

select is(
  (select count(*)::int from public.organizations where id = '22222222-2222-2222-2222-222222222222'),
  0,
  'org_a administrator cannot see org_b'
);

select is(
  (select count(*)::int from public.organization_users),
  2,
  'org_a administrator sees both org_a members'
);

select lives_ok(
  $$ update public.organization_settings set receipt_prefix = 'ORGA'
     where organization_id = '11111111-1111-1111-1111-111111111111' $$,
  'org_a administrator can update org_a settings'
);

select is(
  (select count(*)::int from public.organization_settings where organization_id = '22222222-2222-2222-2222-222222222222'),
  0,
  'org_a administrator cannot see org_b settings'
);

select is(
  (select count(*)::int from public.platform_users),
  0,
  'org_a administrator cannot see platform_users'
);

select throws_ok(
  $$ insert into public.audit_logs (organization_id, action, entity_type)
     values ('11111111-1111-1111-1111-111111111111', 'TEST', 'test') $$,
  'Organization users can never write audit_logs directly (insert-only via log_audit_event)'
);

-- ---------------------------------------------------------------------------
-- Org A Viewer
-- ---------------------------------------------------------------------------
set local request.jwt.claims to '{"sub":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","role":"authenticated"}';

select is(
  (select count(*)::int from public.organization_settings where organization_id = '11111111-1111-1111-1111-111111111111'),
  0,
  'org_a viewer has no access to organization_settings (administrator-only)'
);

update public.organization_users set role = 'administrator'
  where user_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

select is(
  (select role from public.organization_users where user_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),
  'viewer',
  'org_a viewer cannot self-promote to administrator (RLS silently blocks the update)'
);

-- ---------------------------------------------------------------------------
-- Platform Owner
-- ---------------------------------------------------------------------------
set local request.jwt.claims to '{"sub":"cccccccc-cccc-cccc-cccc-cccccccccccc","role":"authenticated"}';

select is(
  (select count(*)::int from public.organizations),
  2,
  'platform owner sees every organization'
);

select lives_ok(
  $$ update public.organizations set status = 'suspended' where id = '22222222-2222-2222-2222-222222222222' $$,
  'platform owner can change any organization''s status'
);

select * from finish();

rollback;
