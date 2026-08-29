import { useQuery } from "@tanstack/react-query";
import { authKeys, mapPlatformUserRow, type PlatformUser } from "@stewardflow/shared";
import { useSupabase, useUser } from "../auth-context";

/**
 * Resolves the signed-in user's platform_users row, if any. Returns
 * `null` (not an error) when the user is an organization user rather
 * than a platform user — callers use that to route accordingly.
 */
export function usePlatformProfile() {
  const supabase = useSupabase();
  const user = useUser();

  return useQuery<PlatformUser | null>({
    queryKey: authKeys.platformProfile(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("platform_users")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle();

      if (error) throw error;
      return data ? mapPlatformUserRow(data) : null;
    },
    enabled: Boolean(user),
    staleTime: 5 * 60 * 1000,
  });
}
