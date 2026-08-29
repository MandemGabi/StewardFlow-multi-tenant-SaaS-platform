import { useQuery } from "@tanstack/react-query";
import { receiptKeys } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import * as api from "./api";

export function useReceipts(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: receiptKeys.lists(organizationId),
    queryFn: () => api.fetchReceipts(supabase, organizationId),
  });
}

export function useReceipt(id: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["receipt", id],
    queryFn: () => api.fetchReceipt(supabase, id!),
    enabled: Boolean(id),
  });
}
