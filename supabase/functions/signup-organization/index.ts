// Public — no caller permission check. Anyone may create a new
// organization and become its first Administrator directly, with no
// Platform Console involvement and no email verification step (a
// deliberate V1 simplicity trade-off).
//
// Unlike create-organization/invite-organization-user, there is no
// legitimate authenticated actor at call time to attribute writes to —
// this function uses the service-role admin client for every write, not
// a caller-scoped client. audit_logs.actor_user_id will be null for this
// bootstrap transaction; created_by/invited_by are still set to the new
// user's own id directly wherever those columns exist.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/clients.ts";

interface SignupOrganizationBody {
  name: string;
  slug: string;
  contactEmail: string;
  contactPhone?: string;
  timezone: string;
  currency: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function validate(body: Partial<SignupOrganizationBody>): string | null {
  if (!body.name || body.name.trim().length < 2) return "Organization name must be at least 2 characters.";
  if (!body.slug || !SLUG_RE.test(body.slug)) return "Slug must be lowercase letters, numbers, and hyphens.";
  if (!body.contactEmail || !EMAIL_RE.test(body.contactEmail)) return "A valid contact email is required.";
  if (!body.timezone) return "Timezone is required.";
  if (!body.currency || body.currency.length !== 3) return "A 3-letter currency code is required.";
  if (!body.firstName?.trim()) return "First name is required.";
  if (!body.lastName?.trim()) return "Last name is required.";
  if (!body.email || !EMAIL_RE.test(body.email)) return "A valid email is required.";
  if (!body.password || body.password.length < 8) return "Password must be at least 8 characters.";
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return errorResponse("Method not allowed", 405);

  let body: Partial<SignupOrganizationBody>;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  const validationError = validate(body);
  if (validationError) return errorResponse(validationError);
  const input = body as SignupOrganizationBody;

  const supabaseAdmin = createAdminClient();

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("organizations")
    .select("id")
    .eq("slug", input.slug)
    .maybeSingle();
  if (existingError) return errorResponse(existingError.message, 500);
  if (existing) return errorResponse("An organization with this slug already exists.", 409);

  const { data: created, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { first_name: input.firstName, last_name: input.lastName },
  });
  if (createUserError || !created?.user) {
    return errorResponse(createUserError?.message ?? "Failed to create your account.", 500);
  }
  const newUserId = created.user.id;

  async function rollbackUser() {
    await supabaseAdmin.auth.admin.deleteUser(newUserId).catch(() => undefined);
  }

  const { data: organization, error: organizationError } = await supabaseAdmin
    .from("organizations")
    .insert({
      name: input.name,
      slug: input.slug,
      status: "trial",
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone || null,
      timezone: input.timezone,
      currency: input.currency,
    })
    .select("id")
    .single();

  if (organizationError || !organization) {
    await rollbackUser();
    return errorResponse(organizationError?.message ?? "Failed to create organization.", 500);
  }

  const nowIso = new Date().toISOString();
  const { error: orgUserError } = await supabaseAdmin.from("organization_users").insert({
    organization_id: organization.id,
    user_id: newUserId,
    role: "administrator",
    first_name: input.firstName,
    last_name: input.lastName,
    invited_by: newUserId,
    joined_at: nowIso,
  });

  if (orgUserError) {
    await rollbackUser();
    return errorResponse(orgUserError.message, 500);
  }

  const { error: settingsError } = await supabaseAdmin.from("organization_settings").insert({
    organization_id: organization.id,
    default_currency: input.currency,
  });
  if (settingsError) {
    return errorResponse(settingsError.message, 500);
  }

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
