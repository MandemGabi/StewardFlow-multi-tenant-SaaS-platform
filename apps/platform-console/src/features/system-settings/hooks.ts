import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { platformSettingsKeys } from "@stewardflow/shared";
import type { PlatformSettingsInput } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import { fetchPlatformSettings, updatePlatformSettings } from "./api";

export function usePlatformSettings() {
  const supabase = useSupabase();
  return useQuery({
    queryKey: platformSettingsKeys.all(),
    queryFn: () => fetchPlatformSettings(supabase),
  });
}

export function useUpdatePlatformSettings() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlatformSettingsInput) => updatePlatformSettings(supabase, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: platformSettingsKeys.all() });
    },
  });
}
