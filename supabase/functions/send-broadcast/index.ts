// Administrator-only manual broadcast: enqueues one notification_queue
// row per selected contributor who has a phone number on file. Actual
// delivery happens asynchronously via process-notification-queue.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createUserClient } from "../_shared/clients.ts";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface SendBroadcastBody {
  organizationId?: string;
  channel?: "sms" | "whatsapp";
  message?: string;
  contributorIds?: string[];
}

function renderBroadcast(message: string, contributorName: string): string {
  return message.split("{{contributorName}}").join(contributorName);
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

  let body: SendBroadcastBody;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  if (!body.organizationId || !UUID_RE.test(body.organizationId)) {
    return errorResponse("A valid organizationId is required.");
  }
  if (body.channel !== "sms" && body.channel !== "whatsapp") {
    return errorResponse("channel must be 'sms' or 'whatsapp'.");
  }
  if (!body.message?.trim()) {
    return errorResponse("Message is required.");
  }
  if (!Array.isArray(body.contributorIds) || body.contributorIds.length === 0) {
    return errorResponse("Select at least one recipient.");
  }

  const { data: isAdmin, error: roleError } = await supabaseUser.rpc("has_org_role", {
    p_org_id: body.organizationId,
    p_roles: ["administrator"],
  });
  if (roleError) return errorResponse(roleError.message, 500);
  if (!isAdmin) {
    return errorResponse("Only an Administrator can send a broadcast.", 403);
  }

  const { data: contributors, error: contributorsError } = await supabaseUser
    .from("contributors")
    .select("id, display_name, phone")
    .eq("organization_id", body.organizationId)
    .in("id", body.contributorIds)
    .not("phone", "is", null);
  if (contributorsError) return errorResponse(contributorsError.message, 500);
  if (!contributors || contributors.length === 0) {
    return errorResponse("None of the selected contributors have a phone number on file.", 422);
  }

  const rows = contributors.map((contributor) => ({
    organization_id: body.organizationId,
    contributor_id: contributor.id,
    channel: body.channel,
    recipient_phone: contributor.phone!,
    rendered_message: renderBroadcast(body.message!.trim(), contributor.display_name),
    status: "pending" as const,
  }));

  const { error: insertError } = await supabaseUser.from("notification_queue").insert(rows);
  if (insertError) return errorResponse(insertError.message, 500);

  return jsonResponse({ queued: rows.length, skipped: body.contributorIds.length - contributors.length });
});
