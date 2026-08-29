// Platform Console only. Creates a new tenant organization, its default
// settings row, and invites its first Administrator.
//
// Only auth.admin.inviteUserByEmail() genuinely needs the service-role
// key — every table write runs as the calling platform user (via their
// forwarded JWT) so RLS applies normally and audit_logs.actor_user_id is
// correctly attributed to them, not left null.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient, createUserClient } from "../_shared/clients.ts";

interface CreateOrganizationBody {
  name: string;
  slug: string;
  contactEmail: string;
  contactPhone?: string;
  timezone: string;
  currency: string;
  adminFirstName: string;
  adminLastName: string;
  adminEmail: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function validate(body: Partial<CreateOrganizationBody>): string | null {
  if (!body.name || body.name.trim().length < 2) return "Organization name must be at least 2 characters.";
  if (!body.slug || !SLUG_RE.test(body.slug)) return "Slug must be lowercase letters, numbers, and hyphens.";
  if (!body.contactEmail || !EMAIL_RE.test(body.contactEmail)) return "A valid contact email is required.";
  if (!body.timezone) return "Timezone is required.";
  if (!body.currency || body.currency.length !== 3) return "A 3-letter currency code is required.";
  if (!body.adminFirstName?.trim()) return "Administrator first name is required.";
  if (!body.adminLastName?.trim()) return "Administrator last name is required.";
  if (!body.adminEmail || !EMAIL_RE.test(body.adminEmail)) return "A valid administrator email is required.";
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

  const { data: platformUser, error: platformUserError } = await supabaseUser
    .from("platform_users")
    .select("id, role, is_active")
    .eq("id", caller.id)
    .maybeSingle();
  if (platformUserError) return errorResponse(platformUserError.message, 500);
  if (!platformUser || !platformUser.is_active || !["platform_owner", "platform_admin"].includes(platformUser.role)) {
    return errorResponse("You do not have permission to create organizations.", 403);
  }

  let body: Partial<CreateOrganizationBody>;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const validationError = validate(body);
  if (validationError) return errorResponse(validationError);
  const input = body as CreateOrganizationBody;

  const { data: existing, error: existingError } = await supabaseUser
    .from("organizations")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();
  if (existingError) return errorResponse(existingError.message, 500);
  if (existing) return errorResponse("An organization with this slug already exists.", 409);

  const supabaseAdmin = createAdminClient();
  const portalUrl = Deno.env.get("ORGANIZATION_PORTAL_URL");

  const { data: invited, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(input.adminEmail, {
    redirectTo: portalUrl ? `${portalUrl}/set-password` : undefined,
    data: { first_name: input.adminFirstName, last_name: input.adminLastName },
  });
  if (inviteError || !invited?.user) {
    return errorResponse(inviteError?.message ?? "Failed to invite administrator.", 500);
  }
  const invitedUserId = invited.user.id;

  async function rollbackInvite() {
    await supabaseAdmin.auth.admin.deleteUser(invitedUserId).catch(() => undefined);
  }

  const { data: organization, error: organizationError } = await supabaseUser
    .from("organizations")
    .insert({
      name: input.name,
      slug: input.slug,
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone || null,
      timezone: input.timezone,
      currency: input.currency,
      created_by: platformUser.id,
    })
    .select("id")
    .single();

  if (organizationError || !organization) {
    await rollbackInvite();
    return errorResponse(organizationError?.message ?? "Failed to create organization.", 500);
  }

  const { error: orgUserError } = await supabaseUser.from("organization_users").insert({
    organization_id: organization.id,
    user_id: invitedUserId,
    role: "administrator",
    first_name: input.adminFirstName,
    last_name: input.adminLastName,
    invited_by: caller.id,
  });

  if (orgUserError) {
    await rollbackInvite();
    return errorResponse(orgUserError.message, 500);
  }

  const { error: settingsError } = await supabaseUser.from("organization_settings").insert({
    organization_id: organization.id,
    default_currency: input.currency,
  });

  if (settingsError) {
    return errorResponse(settingsError.message, 500);
  }

  // Seed defaults from platform_settings. Uses the admin client: this is
  // the platform's own onboarding process (not an "organization
  // operation"), and the caller may be a platform_admin who has no
  // organization_users row in this brand-new org yet, so the normal
  // has_org_role()-gated insert policies on these tables wouldn't apply.
  const { data: defaults } = await supabaseAdmin
    .from("platform_settings")
    .select("default_contributor_types, default_notification_templates")
    .eq("id", true)
    .maybeSingle();

  const contributorTypes = (defaults?.default_contributor_types ?? []) as { name: string }[];
  if (contributorTypes.length > 0) {
    await supabaseAdmin.from("contributor_types").insert(
      contributorTypes.map((type) => ({
        organization_id: organization.id,
        name: type.name,
        is_system: true,
      })),
    );
  }

  const notificationTemplates = (defaults?.default_notification_templates ?? []) as {
    channel: "sms" | "whatsapp";
    eventType: string;
    name: string;
    body: string;
  }[];
  if (notificationTemplates.length > 0) {
    await supabaseAdmin.from("notification_templates").insert(
      notificationTemplates.map((template) => ({
        organization_id: organization.id,
        channel: template.channel,
        event_type: template.eventType,
        name: template.name,
        body: template.body,
      })),
    );
  }

  return jsonResponse({ organizationId: organization.id });
});
