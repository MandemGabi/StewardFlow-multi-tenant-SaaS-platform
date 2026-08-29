// Called by an organization Administrator (or a platform user, for
// support purposes) to invite a new user into an organization.
//
// Only auth.admin.inviteUserByEmail() needs the service-role key; the
// organization_users insert runs as the calling user so RLS applies and
// audit_logs.actor_user_id / invited_by are correctly attributed.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient, createUserClient } from "../_shared/clients.ts";

const ORGANIZATION_ROLES = ["administrator", "finance_officer", "data_entry_clerk", "viewer"] as const;
type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

interface InviteOrganizationUserBody {
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: OrganizationRole;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validate(body: Partial<InviteOrganizationUserBody>): string | null {
  if (!body.organizationId || !UUID_RE.test(body.organizationId)) return "A valid organizationId is required.";
  if (!body.firstName?.trim()) return "First name is required.";
  if (!body.lastName?.trim()) return "Last name is required.";
  if (!body.email || !EMAIL_RE.test(body.email)) return "A valid email is required.";
  if (!body.role || !ORGANIZATION_ROLES.includes(body.role)) return "A valid role is required.";
  return null;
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

  let body: Partial<InviteOrganizationUserBody>;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const validationError = validate(body);
  if (validationError) return errorResponse(validationError);
  const input = body as InviteOrganizationUserBody;

  const [{ data: isOrgAdmin, error: orgAdminError }, { data: isPlatformUser, error: platformUserError }] =
    await Promise.all([
      supabaseUser.rpc("has_org_role", { p_org_id: input.organizationId, p_roles: ["administrator"] }),
      supabaseUser.rpc("is_platform_user"),
    ]);
  if (orgAdminError) return errorResponse(orgAdminError.message, 500);
  if (platformUserError) return errorResponse(platformUserError.message, 500);
  if (!isOrgAdmin && !isPlatformUser) {
    return errorResponse("You do not have permission to invite users to this organization.", 403);
  }

  const supabaseAdmin = createAdminClient();
  const portalUrl = Deno.env.get("ORGANIZATION_PORTAL_URL");

  const { data: invited, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(input.email, {
    redirectTo: portalUrl ? `${portalUrl}/set-password` : undefined,
    data: { first_name: input.firstName, last_name: input.lastName },
  });
  if (inviteError || !invited?.user) {
    return errorResponse(inviteError?.message ?? "Failed to invite user.", 500);
  }
  const invitedUserId = invited.user.id;

  const { data: organizationUser, error: insertError } = await supabaseUser
    .from("organization_users")
    .insert({
      organization_id: input.organizationId,
      user_id: invitedUserId,
      role: input.role,
      first_name: input.firstName,
      last_name: input.lastName,
      invited_by: caller.id,
    })
    .select("id")
    .single();

  if (insertError || !organizationUser) {
    await supabaseAdmin.auth.admin.deleteUser(invitedUserId).catch(() => undefined);
    return errorResponse(insertError?.message ?? "Failed to add user to organization.", 500);
  }

  return jsonResponse({ organizationUserId: organizationUser.id });
});
