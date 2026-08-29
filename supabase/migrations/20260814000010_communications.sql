-- StewardFlow — Module 6: Communications (Notification Templates + Queue)
-- and the second half of the automatic confirmation chain: every
-- confirmed transaction queues an SMS/WhatsApp notification per active
-- template, with placeholders rendered server-side.

create type public.notification_channel as enum ('sms', 'whatsapp');
create type public.notification_status as enum ('pending', 'sent', 'failed', 'retrying');

create table public.notification_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  channel public.notification_channel not null,
  event_type text,
  name text not null check (char_length(name) between 1 and 150),
  body text not null check (char_length(body) between 1 and 1600),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.notification_templates.event_type is
  'e.g. contribution_confirmed. Null means the template is only used for manual broadcasts, not automatic events.';
comment on column public.notification_templates.body is
  'Placeholders: {{organizationName}} {{contributorName}} {{campaignName}} {{amount}} {{receiptNumber}} {{outstandingBalance}} {{transactionDate}}';

create index notification_templates_org_idx on public.notification_templates (organization_id);
create index notification_templates_org_event_idx on public.notification_templates (organization_id, event_type) where is_active;

create table public.notification_queue (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contributor_id uuid references public.contributors (id) on delete set null,
  channel public.notification_channel not null,
  recipient_phone text not null,
  template_id uuid references public.notification_templates (id) on delete set null,
  rendered_message text not null,
  related_transaction_id uuid references public.transactions (id) on delete set null,
  status public.notification_status not null default 'pending',
  attempt_count integer not null default 0,
  last_attempted_at timestamptz,
  sent_at timestamptz,
  error_message text,
  scheduled_for timestamptz,
  created_at timestamptz not null default now()
);

create index notification_queue_org_idx on public.notification_queue (organization_id);
create index notification_queue_status_idx on public.notification_queue (status) where status in ('pending', 'retrying');

create trigger set_updated_at
  before update on public.notification_templates
  for each row execute function public.set_updated_at();

create trigger audit_notification_templates
  after insert or update or delete on public.notification_templates
  for each row execute function public.tg_audit_log();

alter table public.notification_templates enable row level security;
alter table public.notification_queue enable row level security;

create policy notification_templates_platform_select on public.notification_templates
  for select
  using (public.is_platform_user());

create policy notification_templates_members_select on public.notification_templates
  for select
  using (public.is_org_member(organization_id));

create policy notification_templates_admin_write on public.notification_templates
  for insert
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

create policy notification_templates_admin_update on public.notification_templates
  for update
  using (public.has_org_role(organization_id, array['administrator']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

create policy notification_templates_admin_delete on public.notification_templates
  for delete
  using (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

create policy notification_queue_platform_select on public.notification_queue
  for select
  using (public.is_platform_user());

create policy notification_queue_members_select on public.notification_queue
  for select
  using (public.is_org_member(organization_id));

-- Administrators can enqueue manual broadcasts directly; automatic
-- queueing from confirmed transactions goes through the SECURITY
-- DEFINER trigger below regardless of the caller's role.
create policy notification_queue_admin_insert on public.notification_queue
  for insert
  with check (public.has_org_role(organization_id, array['administrator']::public.organization_role[]));

-- ---------------------------------------------------------------------------
-- Placeholder rendering + the automatic "queue notifications" step of the
-- confirmation chain (the receipt-generation half lives in
-- 20260814000008_transactions_and_receipts.sql).
-- ---------------------------------------------------------------------------
create function public.render_notification_template(p_body text, p_values jsonb)
returns text
language plpgsql
immutable
as $$
declare
  v_result text := p_body;
  v_key text;
  v_value text;
begin
  for v_key, v_value in select key, value from jsonb_each_text(p_values) loop
    v_result := replace(v_result, '{{' || v_key || '}}', coalesce(v_value, ''));
  end loop;
  return v_result;
end;
$$;

create function public.handle_transaction_confirmed_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contributor record;
  v_campaign record;
  v_organization record;
  v_receipt record;
  v_outstanding numeric;
  v_values jsonb;
  v_template record;
begin
  select display_name, phone into v_contributor
    from public.contributors where id = new.contributor_id;

  if v_contributor.phone is null then
    return new;
  end if;

  select name into v_campaign from public.campaigns where id = new.campaign_id;
  select name into v_organization from public.organizations where id = new.organization_id;
  select receipt_number into v_receipt from public.receipts where transaction_id = new.id;

  v_outstanding := 0;
  if new.commitment_id is not null then
    select outstanding_balance into v_outstanding
      from public.commitment_progress where commitment_id = new.commitment_id;
  end if;

  v_values := jsonb_build_object(
    'organizationName', v_organization.name,
    'contributorName', v_contributor.display_name,
    'campaignName', v_campaign.name,
    'amount', to_char(new.amount, 'FM999,999,999.00'),
    'receiptNumber', coalesce(v_receipt.receipt_number, ''),
    'outstandingBalance', to_char(coalesce(v_outstanding, 0), 'FM999,999,999.00'),
    'transactionDate', to_char(new.transaction_date, 'YYYY-MM-DD')
  );

  for v_template in
    select id, channel, body from public.notification_templates
    where organization_id = new.organization_id
      and event_type = 'contribution_confirmed'
      and is_active = true
  loop
    insert into public.notification_queue (
      organization_id, contributor_id, channel, recipient_phone, template_id,
      rendered_message, related_transaction_id, status
    ) values (
      new.organization_id, new.contributor_id, v_template.channel, v_contributor.phone, v_template.id,
      public.render_notification_template(v_template.body, v_values), new.id, 'pending'
    );
  end loop;

  return new;
end;
$$;

revoke execute on function public.handle_transaction_confirmed_notifications() from public;
revoke execute on function public.handle_transaction_confirmed_notifications() from anon, authenticated;

create trigger handle_transaction_confirmed_notifications
  after insert or update of status on public.transactions
  for each row
  when (new.status = 'confirmed')
  execute function public.handle_transaction_confirmed_notifications();

-- ---------------------------------------------------------------------------
-- Platform System Settings — a singleton row of defaults applied to
-- every newly created organization (default contributor types, default
-- notification templates). platform_owner-only.
-- ---------------------------------------------------------------------------
create table public.platform_settings (
  id boolean primary key default true,
  default_contributor_types jsonb not null default '[]'::jsonb,
  default_notification_templates jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  check (id)
);

comment on table public.platform_settings is 'Singleton (id is always true) — exactly one row.';

create trigger set_updated_at
  before update on public.platform_settings
  for each row execute function public.set_updated_at();

alter table public.platform_settings enable row level security;

create policy platform_settings_owner_access on public.platform_settings
  for all
  using (public.current_platform_role() = 'platform_owner')
  with check (public.current_platform_role() = 'platform_owner');

insert into public.platform_settings (default_contributor_types, default_notification_templates)
values (
  '[
    {"name": "Individual"}, {"name": "Family"}, {"name": "Ministry"}, {"name": "Department"},
    {"name": "Choir"}, {"name": "Youth Group"}, {"name": "Women''s Fellowship"}, {"name": "Men''s Fellowship"},
    {"name": "Sponsor"}, {"name": "Company"}, {"name": "Anonymous"}, {"name": "Other"}
  ]'::jsonb,
  '[
    {
      "channel": "sms",
      "eventType": "contribution_confirmed",
      "name": "Contribution Confirmed (SMS)",
      "body": "Dear {{contributorName}}, thank you for your gift of {{amount}} to {{campaignName}}. Receipt: {{receiptNumber}}. Outstanding balance: {{outstandingBalance}}. - {{organizationName}}"
    },
    {
      "channel": "whatsapp",
      "eventType": "contribution_confirmed",
      "name": "Contribution Confirmed (WhatsApp)",
      "body": "Dear {{contributorName}}, thank you for your gift of {{amount}} to {{campaignName}} on {{transactionDate}}. Receipt: {{receiptNumber}}. Outstanding balance: {{outstandingBalance}}. - {{organizationName}}"
    }
  ]'::jsonb
);
