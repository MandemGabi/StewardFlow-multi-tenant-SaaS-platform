// Records a reversal or adjustment against an already-confirmed
// transaction — the only way financial history is ever "corrected" per
// the spec: never edit or delete, always a new immutable row referencing
// the original. Administrator/Finance Officer only, effective
// immediately (inserted as already confirmed), which fires the same
// receipt + notification chain as any other confirmed transaction.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createUserClient } from "../_shared/clients.ts";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface CreateAdjustmentBody {
  referenceTransactionId?: string;
  transactionType?: "reversal" | "adjustment";
  amount?: number;
  notes?: string;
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

  let body: CreateAdjustmentBody;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  if (!body.referenceTransactionId || !UUID_RE.test(body.referenceTransactionId)) {
    return errorResponse("A valid referenceTransactionId is required.");
  }
  if (body.transactionType !== "reversal" && body.transactionType !== "adjustment") {
    return errorResponse("transactionType must be 'reversal' or 'adjustment'.");
  }
  if (typeof body.amount !== "number" || body.amount === 0) {
    return errorResponse("A nonzero amount is required.");
  }
  if (!body.notes?.trim()) {
    return errorResponse("A note explaining the correction is required.");
  }

  const { data: original, error: fetchError } = await supabaseUser
    .from("transactions")
    .select("id, organization_id, campaign_id, commitment_id, contributor_id, currency, payment_method, amount, status")
    .eq("id", body.referenceTransactionId)
    .maybeSingle();
  if (fetchError) return errorResponse(fetchError.message, 500);
  if (!original) return errorResponse("Original transaction not found.", 404);
  if (original.status !== "confirmed") {
    return errorResponse("Only a confirmed transaction can be reversed or adjusted.", 409);
  }

  if (body.transactionType === "reversal" && body.amount !== -original.amount) {
    return errorResponse(
      `A reversal must exactly offset the original transaction (expected ${-original.amount}).`,
    );
  }

  const { data: canApprove, error: roleError } = await supabaseUser.rpc("has_org_role", {
    p_org_id: original.organization_id,
    p_roles: ["administrator", "finance_officer"],
  });
  if (roleError) return errorResponse(roleError.message, 500);
  if (!canApprove) {
    return errorResponse("You do not have permission to record corrections for this organization.", 403);
  }

  const nowIso = new Date().toISOString();
  const { data: created, error: insertError } = await supabaseUser
    .from("transactions")
    .insert({
      organization_id: original.organization_id,
      campaign_id: original.campaign_id,
      commitment_id: original.commitment_id,
      contributor_id: original.contributor_id,
      amount: body.amount,
      currency: original.currency,
      payment_method: original.payment_method,
      status: "confirmed",
      transaction_type: body.transactionType,
      reference_transaction_id: original.id,
      transaction_date: nowIso.slice(0, 10),
      notes: body.notes.trim(),
      recorded_by: caller.id,
      confirmed_by: caller.id,
      confirmed_at: nowIso,
    })
    .select("id, amount, transaction_type")
    .single();

  if (insertError || !created) {
    return errorResponse(insertError?.message ?? "Failed to record correction.", 500);
  }

  return jsonResponse({ transaction: created });
});
