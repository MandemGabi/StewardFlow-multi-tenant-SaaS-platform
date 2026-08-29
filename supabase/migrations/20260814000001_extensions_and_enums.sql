-- StewardFlow — Module 1: extensions and role/status enums.
-- Enums here MUST stay in sync with packages/shared/src/roles.ts.

create extension if not exists "pgcrypto";

create type public.platform_role as enum (
  'platform_owner',
  'platform_admin',
  'platform_support'
);

create type public.organization_role as enum (
  'administrator',
  'finance_officer',
  'data_entry_clerk',
  'viewer'
);

create type public.organization_status as enum (
  'trial',
  'active',
  'suspended',
  'cancelled'
);
