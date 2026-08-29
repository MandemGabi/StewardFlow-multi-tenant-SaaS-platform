import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { organizationKeys } from "@stewardflow/shared";
import type { UpdateOrganizationSettingsInput } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import { fetchOrganizationSettings, updateOrganizationSettings } from "./api";

export function useOrganizationSettings(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: organizationKeys.settings(organizationId),
    queryFn: () => fetchOrganizationSettings(supabase, organizationId),
  });
}

export function useUpdateOrganizationSettings(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateOrganizationSettingsInput) =>
      updateOrganizationSettings(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.settings(organizationId) });
    },
  });
}
