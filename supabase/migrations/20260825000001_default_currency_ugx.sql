-- Change the platform-wide default currency from USD to UGX (Ugandan Shilling).
-- Only affects the column defaults used when a new organization is created
-- without an explicit currency — existing organizations keep whatever
-- currency they already have.

alter table public.organizations
  alter column currency set default 'UGX';

alter table public.organization_settings
  alter column default_currency set default 'UGX';
