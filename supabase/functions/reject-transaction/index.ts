// Rejects a pending transaction. Administrator/Finance Officer only.
// Rejected transactions never affect balances, campaign totals, or
// notifications — the confirmation-chain triggers only fire on
// status = 'confirmed', so simply setting status = 'rejected' here is
// sufficient; no other cleanup is needed.
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { createUserClient } from "../_shared/clients.ts";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  let body: { transactionId?: string; rejectionReason?: string };
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  if (!body.transactionId || !UUID_RE.test(body.transactionId)) {
    return errorResponse("A valid transactionId is required.");
  }
  if (!body.rejectionReason?.trim()) {
    return errorResponse("A rejection reason is required.");
  }

  const { data: transaction, error: fetchError } = await supabaseUser
    .from("transactions")
    .select("id, organization_id, status")
    .eq("id", body.transactionId)
    .maybeSingle();
  if (fetchError) return errorResponse(fetchError.message, 500);
  if (!transaction) return errorResponse("Transaction not found.", 404);
  if (transaction.status !== "pending") {
    return errorResponse(`Transaction is already ${transaction.status} and cannot be rejected.`, 409);
  }

  const { data: canApprove, error: roleError } = await supabaseUser.rpc("has_org_role", {
    p_org_id: transaction.organization_id,
    p_roles: ["administrator", "finance_officer"],
  });
  if (roleError) return errorResponse(roleError.message, 500);
  if (!canApprove) {
    return errorResponse("You do not have permission to reject transactions for this organization.", 403);
  }

  const { data: updated, error: updateError } = await supabaseUser
    .from("transactions")
    .update({
      status: "rejected",
      rejected_by: caller.id,
      rejected_at: new Date().toISOString(),
      rejection_reason: body.rejectionReason.trim(),
    })
    .eq("id", body.transactionId)
    .select("id, status")
    .single();

  if (updateError || !updated) {
    return errorResponse(updateError?.message ?? "Failed to reject transaction.", 500);
  }

  return jsonResponse({ transaction: updated });
});
