-- StewardFlow — Module 5: Contributions/Transactions and Receipts.
-- This is the financial core: confirmed transactions are immutable,
-- corrections happen only via new reversal/adjustment rows, and every
-- confirmed transaction automatically gets exactly one receipt.

create type public.transaction_status as enum ('pending', 'confirmed', 'rejected');
create type public.transaction_type as enum ('contribution', 'reversal', 'adjustment');
create type public.payment_method as enum ('cash', 'bank_transfer', 'card', 'mobile_money', 'cheque', 'other');

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete restrict,
  commitment_id uuid references public.commitments (id) on delete restrict,
  contributor_id uuid not null references public.contributors (id) on delete restrict,
  amount numeric(14, 2) not null,
  currency text not null check (char_length(currency) = 3),
  payment_method public.payment_method not null,
  status public.transaction_status not null default 'pending',
  transaction_type public.transaction_type not null default 'contribution',
  reference_transaction_id uuid references public.transactions (id) on delete restrict,
  transaction_date date not null default current_date,
  notes text,
  recorded_by uuid references auth.users (id) on delete set null,
  confirmed_by uuid references auth.users (id) on delete set null,
  confirmed_at timestamptz,
  rejected_by uuid references auth.users (id) on delete set null,
  rejected_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (transaction_type = 'contribution' and amount > 0)
    or (transaction_type = 'reversal' and amount < 0)
    or (transaction_type = 'adjustment' and amount <> 0)
  ),
  check (
    (transaction_type = 'contribution' and reference_transaction_id is null)
    or (transaction_type in ('reversal', 'adjustment') and reference_transaction_id is not null)
  ),
  check (status <> 'rejected' or (rejected_by is not null and rejected_at is not null)),
  check (status <> 'confirmed' or (confirmed_by is not null and confirmed_at is not null))
);

comment on table public.transactions is
  'Immutable once confirmed or rejected (see prevent_finalized_transaction_update). Corrections are new reversal/adjustment rows referencing the original — never edits or deletes.';

create index transactions_org_idx on public.transactions (organization_id);
create index transactions_org_status_idx on public.transactions (organization_id, status);
create index transactions_campaign_idx on public.transactions (campaign_id);
create index transactions_commitment_idx on public.transactions (commitment_id);
create index transactions_contributor_idx on public.transactions (contributor_id);
create index transactions_reference_idx on public.transactions (reference_transaction_id);

-- A transaction tied to a commitment must agree with that commitment's
-- own campaign/contributor/organization. Runs as the caller (not
-- SECURITY DEFINER) so RLS on commitments applies naturally: a
-- commitment_id from another organization is invisible, so the lookup
-- returns nothing and this correctly rejects the transaction.
create function public.validate_transaction_commitment()
returns trigger
language plpgsql
as $$
declare
  v_commitment record;
begin
  if new.commitment_id is not null then
    select campaign_id, contributor_id, organization_id
      into v_commitment
      from public.commitments
      where id = new.commitment_id;

    if v_commitment is null then
      raise exception 'Commitment % is not visible or does not exist', new.commitment_id;
    end if;

    if v_commitment.campaign_id <> new.campaign_id
       or v_commitment.contributor_id <> new.contributor_id
       or v_commitment.organization_id <> new.organization_id then
      raise exception 'Transaction organization/campaign/contributor must match its commitment';
    end if;
  end if;
  return new;
end;
$$;

create trigger validate_transaction_commitment
  before insert or update on public.transactions
  for each row execute function public.validate_transaction_commitment();

-- The immutability guarantee: once a transaction is confirmed or
-- rejected, no further update is possible at the database level.
create function public.prevent_finalized_transaction_update()
returns trigger
language plpgsql
as $$
begin
  if old.status in ('confirmed', 'rejected') then
    raise exception
      'Transaction % is % and is immutable. Record a reversal or adjustment transaction instead.',
      old.id, old.status;
  end if;
  return new;
end;
$$;

create trigger prevent_finalized_transaction_update
  before update on public.transactions
  for each row execute function public.prevent_finalized_transaction_update();

create trigger set_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

create trigger audit_transactions
  after insert or update or delete on public.transactions
  for each row execute function public.tg_audit_log();

alter table public.transactions enable row level security;

create policy transactions_platform_select on public.transactions
  for select
  using (public.is_platform_user());

create policy transactions_members_select on public.transactions
  for select
  using (public.is_org_member(organization_id));

-- Data Entry Clerks may only ever insert pending transactions.
create policy transactions_insert_data_entry_clerk on public.transactions
  for insert
  with check (
    status = 'pending'
    and public.has_org_role(organization_id, array['data_entry_clerk']::public.organization_role[])
  );

-- Administrators and Finance Officers may insert as pending OR go
-- straight to confirmed ("Finance Officers can record confirmed
-- transactions immediately").
create policy transactions_insert_finance on public.transactions
  for insert
  with check (
    status in ('pending', 'confirmed')
    and public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  );

-- Only Administrators/Finance Officers can edit or approve/reject a
-- still-pending transaction; the immutability trigger backs this up at
-- the table level regardless of what RLS allows.
create policy transactions_update on public.transactions
  for update
  using (
    status = 'pending'
    and public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  )
  with check (
    public.has_org_role(organization_id, array['administrator', 'finance_officer']::public.organization_role[])
  );

-- No delete policy for any org role: financial records are never deleted.

-- ---------------------------------------------------------------------------
-- Receipts — one per confirmed transaction, generated automatically.
-- ---------------------------------------------------------------------------
alter table public.organization_settings
  add column receipt_sequence integer not null default 0;

create function public.generate_receipt_number(p_organization_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prefix text;
  v_sequence integer;
begin
  update public.organization_settings
  set receipt_sequence = receipt_sequence + 1
  where organization_id = p_organization_id
  returning receipt_sequence, receipt_prefix into v_sequence, v_prefix;

  if v_sequence is null then
    raise exception 'No organization_settings row found for organization %', p_organization_id;
  end if;

  return v_prefix || '-' || to_char(now(), 'YYYY') || '-' || lpad(v_sequence::text, 6, '0');
end;
$$;

revoke execute on function public.generate_receipt_number(uuid) from public;
revoke execute on function public.generate_receipt_number(uuid) from anon, authenticated;

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  transaction_id uuid not null unique references public.transactions (id) on delete restrict,
  receipt_number text not null,
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (organization_id, receipt_number)
);

create index receipts_org_idx on public.receipts (organization_id);

alter table public.receipts enable row level security;

create policy receipts_platform_select on public.receipts
  for select
  using (public.is_platform_user());

create policy receipts_members_select on public.receipts
  for select
  using (public.is_org_member(organization_id));

-- No insert/update/delete policy for any client role — receipts are
-- written exclusively by handle_transaction_confirmed_receipt() below,
-- a SECURITY DEFINER trigger function that bypasses RLS as the table
-- owner, exactly like log_audit_event().

create function public.handle_transaction_confirmed_receipt()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.receipts (organization_id, transaction_id, receipt_number)
  values (new.organization_id, new.id, public.generate_receipt_number(new.organization_id));
  return new;
end;
$$;

revoke execute on function public.handle_transaction_confirmed_receipt() from public;
revoke execute on function public.handle_transaction_confirmed_receipt() from anon, authenticated;

-- Fires on direct confirmed inserts (Finance Officer immediate-confirm)
-- and on pending -> confirmed transitions. Cannot double-fire for the
-- same row: prevent_finalized_transaction_update blocks every update
-- once status = 'confirmed', so this can only ever run once per row.
create trigger handle_transaction_confirmed_receipt
  after insert or update of status on public.transactions
  for each row
  when (new.status = 'confirmed')
  execute function public.handle_transaction_confirmed_receipt();
