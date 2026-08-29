import { useQuery } from "@tanstack/react-query";
import {
  authKeys,
  mapOrganizationRow,
  mapOrganizationUserRow,
  type Organization,
  type OrganizationUser,
} from "@stewardflow/shared";
import { useSupabase, useUser } from "../auth-context";

export interface OrganizationMembership {
  membership: OrganizationUser;
  organization: Organization;
}

/**
 * Resolves every active organization the signed-in user belongs to, each
 * paired with its parent organization row (name, status, branding — used
 * to drive the portal's org switcher and the suspended/cancelled gate).
 */
export function useOrganizationMemberships() {
  const supabase = useSupabase();
  const user = useUser();

  return useQuery<OrganizationMembership[]>({
    queryKey: authKeys.organizationMemberships(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organization_users")
        .select("*, organizations(*)")
        .eq("user_id", user!.id)
        .eq("is_active", true);

      if (error) throw error;

      return (data ?? [])
        .filter((row): row is typeof row & { organizations: NonNullable<typeof row.organizations> } =>
          Boolean(row.organizations),
        )
        .map((row) => ({
          membership: mapOrganizationUserRow(row),
          organization: mapOrganizationRow(row.organizations),
        }));
    },
    enabled: Boolean(user),
    staleTime: 5 * 60 * 1000,
  });
}
