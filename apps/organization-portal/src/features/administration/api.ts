import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import { mapAuditLogRow, type AuditLog } from "@stewardflow/shared";

export async function fetchAuditLogs(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<AuditLog[]> {
  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map(mapAuditLogRow);
}
