import { invokeFunction, type TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapOrganizationUserRow,
  type InviteOrganizationUserInput,
  type OrganizationUser,
} from "@stewardflow/shared";

export async function fetchOrganizationUsers(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<OrganizationUser[]> {
  const { data, error } = await supabase
    .from("organization_users")
    .select("*")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapOrganizationUserRow);
}

/**
 * Invites a new user into the organization via the invite-organization-user
 * Edge Function — creating the auth.users record requires the service-role
 * key, so this cannot be a direct client-side insert.
 */
export async function inviteOrganizationUser(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: InviteOrganizationUserInput,
) {
  return invokeFunction<{ organizationUserId: string }>(supabase, "invite-organization-user", {
    organizationId,
    ...input,
  });
}

export async function updateOrganizationUserRole(
  supabase: TypedSupabaseClient,
  organizationUserId: string,
  role: OrganizationUser["role"],
): Promise<OrganizationUser> {
  const { data, error } = await supabase
    .from("organization_users")
    .update({ role })
    .eq("id", organizationUserId)
    .select("*")
    .single();
  if (error) throw error;
  return mapOrganizationUserRow(data);
}

export async function setOrganizationUserActive(
  supabase: TypedSupabaseClient,
  organizationUserId: string,
  isActive: boolean,
): Promise<OrganizationUser> {
  const { data, error } = await supabase
    .from("organization_users")
    .update({ is_active: isActive })
    .eq("id", organizationUserId)
    .select("*")
    .single();
  if (error) throw error;
  return mapOrganizationUserRow(data);
}
