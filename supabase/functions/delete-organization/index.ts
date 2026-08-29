// Platform Console only, Platform Owner only. Permanently and irreversibly
// deletes an organization and every row that references it (organization
// users, settings, contributors, campaigns, commitments, transactions,
// receipts, communications, audit logs — all cascade via FK) plus, for
// each member, their auth account if this was their only organization.
//
// Uses the service-role admin client for the delete itself: there is no
// RLS DELETE policy on `organizations` at all (deletion is intentionally
// impossible through ordinary RLS-scoped writes), so this Edge Function,
// gated on an explicit platform_owner check, is the only path.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient, createUserClient } from "../_shared/clients.ts";

interface DeleteOrganizationBody {
  organizationId: string;
  confirmSlug: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return errorResponse("Method not allowed", 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization) return errorResponse("Missing authorization header", 401);

  const supabaseUser = createUserClient(authorization);

  const {
    data: { user: caller },
    error: callerError,
  } = await supabaseUser.auth.getUser();
  if (callerError || !caller) return errorResponse("Not authenticated", 401);

  const { data: platformUser, error: platformUserError } = await supabaseUser
    .from("platform_users")
    .select("id, role, is_active")
    .eq("id", caller.id)
    .maybeSingle();
  if (platformUserError) return errorResponse(platformUserError.message, 500);
  if (!platformUser || !platformUser.is_active || platformUser.role !== "platform_owner") {
    return errorResponse("Only a Platform Owner can delete an organization.", 403);
  }

  let body: Partial<DeleteOrganizationBody>;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }
  if (!body.organizationId) return errorResponse("organizationId is required.");
  if (!body.confirmSlug) return errorResponse("confirmSlug is required.");

  const { data: organization, error: organizationError } = await supabaseUser
    .from("organizations")
    .select("id, slug, name")
    .eq("id", body.organizationId)
    .maybeSingle();
  if (organizationError) return errorResponse(organizationError.message, 500);
  if (!organization) return errorResponse("Organization not found.", 404);
  if (body.confirmSlug !== organization.slug) {
    return errorResponse("The confirmation text does not match this organization's slug.", 400);
  }

  const supabaseAdmin = createAdminClient();

  const { data: members, error: membersError } = await supabaseAdmin
    .from("organization_users")
    .select("user_id")
    .eq("organization_id", organization.id);
  if (membersError) return errorResponse(membersError.message, 500);

  const { error: deleteError } = await supabaseAdmin.from("organizations").delete().eq("id", organization.id);
  if (deleteError) return errorResponse(deleteError.message, 500);

  let deletedAccounts = 0;
  for (const member of members ?? []) {
    const { count } = await supabaseAdmin
      .from("organization_users")
      .select("id", { count: "exact", head: true })
      .eq("user_id", member.user_id);
    if (count === 0) {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(member.user_id);
      if (!error) deletedAccounts += 1;
    }
  }

  return jsonResponse({ deletedOrganizationId: organization.id, deletedAccounts });
});
