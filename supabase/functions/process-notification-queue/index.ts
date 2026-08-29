// Dispatches pending notification_queue rows to each organization's
// configured SMS/WhatsApp provider. Runs with the service-role key
// because it works across every organization's queue in one batch —
// this is a system job, not a user-initiated action.
//
// Scope: every SMS/WhatsApp vendor has its own API shape (Termii,
// Africa's Talking, Twilio, Meta Cloud API, ...). Rather than hard-code
// one vendor, this dispatches through a generic webhook the org configures
// in organization_settings.sms_provider/whatsapp_provider (shape:
// { provider, webhookUrl, apiKey, senderId? }) — the queue, retry,
// audit, and template layers around it are what's architecturally
// load-bearing; wiring a specific vendor's native API is a follow-up
// integration task per organization.
//
// Invoke manually (e.g. a "Retry" action in Communications) or wire to a
// scheduled job (pg_cron + pg_net, or an external scheduler hitting this
// URL) once you're ready for fully automatic delivery.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/clients.ts";

const BATCH_SIZE = 50;
const MAX_ATTEMPTS = 5;

interface ProviderConfig {
  provider?: string;
  webhookUrl?: string;
  apiKey?: string;
  senderId?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return errorResponse("Method not allowed", 405);

  const supabaseAdmin = createAdminClient();

  const { data: queueItems, error: queueError } = await supabaseAdmin
    .from("notification_queue")
    .select("id, organization_id, channel, recipient_phone, rendered_message, attempt_count")
    .in("status", ["pending", "retrying"])
    .lte("attempt_count", MAX_ATTEMPTS)
    .order("created_at", { ascending: true })
    .limit(BATCH_SIZE);

  if (queueError) return errorResponse(queueError.message, 500);
  if (!queueItems || queueItems.length === 0) {
    return jsonResponse({ processed: 0, sent: 0, failed: 0 });
  }

  const orgIds = [...new Set(queueItems.map((item) => item.organization_id))];
  const { data: settingsRows, error: settingsError } = await supabaseAdmin
    .from("organization_settings")
    .select("organization_id, sms_provider, whatsapp_provider")
    .in("organization_id", orgIds);
  if (settingsError) return errorResponse(settingsError.message, 500);

  const settingsByOrg = new Map((settingsRows ?? []).map((row) => [row.organization_id, row]));

  let sent = 0;
  let failed = 0;

  for (const item of queueItems) {
    const settings = settingsByOrg.get(item.organization_id);
    const providerConfig = (
      item.channel === "sms" ? settings?.sms_provider : settings?.whatsapp_provider
    ) as ProviderConfig | undefined;

    const nowIso = new Date().toISOString();

    if (!providerConfig?.webhookUrl) {
      failed += 1;
      await supabaseAdmin
        .from("notification_queue")
        .update({
          status: "failed",
          attempt_count: item.attempt_count + 1,
          last_attempted_at: nowIso,
          error_message: `No ${item.channel} provider webhook configured for this organization.`,
        })
        .eq("id", item.id);
      continue;
    }

    try {
      const response = await fetch(providerConfig.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(providerConfig.apiKey ? { Authorization: `Bearer ${providerConfig.apiKey}` } : {}),
        },
        body: JSON.stringify({
          to: item.recipient_phone,
          message: item.rendered_message,
          senderId: providerConfig.senderId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Provider responded with ${response.status}`);
      }

      sent += 1;
      await supabaseAdmin
        .from("notification_queue")
        .update({
          status: "sent",
          attempt_count: item.attempt_count + 1,
          last_attempted_at: nowIso,
          sent_at: nowIso,
          error_message: null,
        })
        .eq("id", item.id);
    } catch (error) {
      failed += 1;
      const nextAttempt = item.attempt_count + 1;
      await supabaseAdmin
        .from("notification_queue")
        .update({
          status: nextAttempt >= MAX_ATTEMPTS ? "failed" : "retrying",
          attempt_count: nextAttempt,
          last_attempted_at: nowIso,
          error_message: error instanceof Error ? error.message : "Unknown delivery error.",
        })
        .eq("id", item.id);
    }
  }

  return jsonResponse({ processed: queueItems.length, sent, failed });
});
