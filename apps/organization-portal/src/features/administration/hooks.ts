import { useQuery } from "@tanstack/react-query";
import { auditLogKeys } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import { fetchAuditLogs } from "./api";

export function useAuditLogs(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: auditLogKeys.all(organizationId),
    queryFn: () => fetchAuditLogs(supabase, organizationId),
  });
}
