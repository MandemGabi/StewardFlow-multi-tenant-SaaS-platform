-- The previous fix (20260825000002) only handled the audit trigger on the
-- organizations table itself. But deleting an organization cascades to six
-- other tables that each have their own audit trigger (organization_users,
-- contributor_types, contributors, campaigns, commitments, transactions,
-- notification_templates) — and every one of those cascade-triggered
-- deletes tries to log an audit entry with organization_id set to the
-- SAME already-deleted organization, hitting the identical foreign key
-- violation from a different table.
--
-- Generalize the fix: on any DELETE, if the organization the row belonged
-- to no longer exists (i.e. this delete is happening as part of that
-- organization's own cascade), log with organization_id = null instead of
-- failing. entity_type/entity_id/before still capture full context.
create or replace function public.tg_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_entity_id uuid;
  v_before jsonb;
  v_after jsonb;
begin
  if tg_op = 'DELETE' then
    v_before := to_jsonb(old);
    v_after := null;
    v_entity_id := old.id;
  elsif tg_op = 'UPDATE' then
    v_before := to_jsonb(old);
    v_after := to_jsonb(new);
    v_entity_id := new.id;
  else
    v_before := null;
    v_after := to_jsonb(new);
    v_entity_id := new.id;
  end if;

  if tg_table_name = 'organizations' then
    v_org_id := v_entity_id;
  else
    v_org_id := coalesce(
      (v_after ->> 'organization_id')::uuid,
      (v_before ->> 'organization_id')::uuid
    );
  end if;

  if tg_op = 'DELETE' and v_org_id is not null
     and not exists (select 1 from public.organizations o where o.id = v_org_id) then
    v_org_id := null;
  end if;

  perform public.log_audit_event(v_org_id, tg_op, tg_table_name, v_entity_id, v_before, v_after);
  return coalesce(new, old);
end;
$$;
