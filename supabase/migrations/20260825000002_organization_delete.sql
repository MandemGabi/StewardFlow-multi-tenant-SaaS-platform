-- Allows organizations to be permanently deleted (Platform Owner only, via
-- the delete-organization Edge Function). Every business table already
-- references organizations(id) on delete cascade, so a plain
-- `delete from organizations where id = ...` removes all of an org's data.
--
-- One fix is required first: tg_audit_log() currently logs a DELETE on
-- organizations with organization_id set to the row's own id. Since the
-- row is already gone from the table by the time the AFTER DELETE trigger
-- fires, that insert into audit_logs would violate its own foreign key
-- and roll back the entire delete. For this one case only, log with
-- organization_id = null instead — entity_type/entity_id/before still
-- capture full context, and audit_logs.organization_id is nullable.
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
    v_org_id := case when tg_op = 'DELETE' then null else v_entity_id end;
  else
    v_org_id := coalesce(
      (v_after ->> 'organization_id')::uuid,
      (v_before ->> 'organization_id')::uuid
    );
  end if;

  perform public.log_audit_event(v_org_id, tg_op, tg_table_name, v_entity_id, v_before, v_after);
  return coalesce(new, old);
end;
$$;
