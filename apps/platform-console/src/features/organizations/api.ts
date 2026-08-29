import { invokeFunction, type TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapOrganizationRow,
  mapOrganizationUserRow,
  organizationBrandingToJson,
  type CreateOrganizationInput,
  type Organization,
  type OrganizationUser,
  type UpdateOrganizationInput,
  type UpdateOrganizationStatusInput,
} from "@stewardflow/shared";

export async function fetchOrganizations(supabase: TypedSupabaseClient): Promise<Organization[]> {
  const { data, error } = await supabase.from("organizations").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapOrganizationRow);
}

export async function fetchOrganization(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<Organization> {
  const { data, error } = await supabase.from("organizations").select("*").eq("id", organizationId).single();
  if (error) throw error;
  return mapOrganizationRow(data);
}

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
 * Creates the organization, its default settings row, and its first
 * Administrator via the create-organization Edge Function — this needs
 * the service-role key to invite the admin's auth user, so it cannot be
 * done with a direct client-side insert.
 */
export async function createOrganization(supabase: TypedSupabaseClient, input: CreateOrganizationInput) {
  return invokeFunction<{ organizationId: string }>(supabase, "create-organization", input);
}

export async function updateOrganization(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: UpdateOrganizationInput,
): Promise<Organization> {
  const { data, error } = await supabase
    .from("organizations")
    .update({
      name: input.name,
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone || null,
      timezone: input.timezone,
      currency: input.currency,
      branding: organizationBrandingToJson(input.branding),
    })
    .eq("id", organizationId)
    .select("*")
    .single();
  if (error) throw error;
  return mapOrganizationRow(data);
}

/**
 * Permanently deletes the organization and everything that references it.
 * Irreversible — routed through the delete-organization Edge Function so
 * the platform_owner check and slug-confirmation guard happen server-side,
 * not just in the UI.
 */
export async function deleteOrganization(
  supabase: TypedSupabaseClient,
  organizationId: string,
  confirmSlug: string,
) {
  return invokeFunction<{ deletedOrganizationId: string; deletedAccounts: number }>(
    supabase,
    "delete-organization",
    { organizationId, confirmSlug },
  );
}

export async function updateOrganizationStatus(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: UpdateOrganizationStatusInput,
): Promise<Organization> {
  const { data, error } = await supabase
    .from("organizations")
    .update({ status: input.status })
    .eq("id", organizationId)
    .select("*")
    .single();
  if (error) throw error;
  return mapOrganizationRow(data);
}
