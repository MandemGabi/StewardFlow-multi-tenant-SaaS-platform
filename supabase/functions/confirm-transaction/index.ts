// Confirms a pending transaction. Administrator/Finance Officer only.
//
// This function only validates and performs the UPDATE as the calling
// user — RLS enforces the role gate, and the DB triggers
// (handle_transaction_confirmed_receipt / _notifications) do the actual
// "chain of business operations" automatically. This function exists to
// turn a raw RLS/constraint failure into a clear error message.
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

  let body: { transactionId?: string };
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body");
  }

  if (!body.transactionId || !UUID_RE.test(body.transactionId)) {
    return errorResponse("A valid transactionId is required.");
  }

  const { data: transaction, error: fetchError } = await supabaseUser
    .from("transactions")
    .select("id, organization_id, status")
    .eq("id", body.transactionId)
    .maybeSingle();
  if (fetchError) return errorResponse(fetchError.message, 500);
  if (!transaction) return errorResponse("Transaction not found.", 404);
  if (transaction.status !== "pending") {
    return errorResponse(`Transaction is already ${transaction.status} and cannot be confirmed again.`, 409);
  }

  const { data: canApprove, error: roleError } = await supabaseUser.rpc("has_org_role", {
    p_org_id: transaction.organization_id,
    p_roles: ["administrator", "finance_officer"],
  });
  if (roleError) return errorResponse(roleError.message, 500);
  if (!canApprove) {
    return errorResponse("You do not have permission to confirm transactions for this organization.", 403);
  }

  const { data: updated, error: updateError } = await supabaseUser
    .from("transactions")
    .update({ status: "confirmed", confirmed_by: caller.id, confirmed_at: new Date().toISOString() })
    .eq("id", body.transactionId)
    .select("id, status, confirmed_at")
    .single();

  if (updateError || !updated) {
    return errorResponse(updateError?.message ?? "Failed to confirm transaction.", 500);
  }

  const { data: receipt } = await supabaseUser
    .from("receipts")
    .select("receipt_number")
    .eq("transaction_id", body.transactionId)
    .maybeSingle();

  return jsonResponse({ transaction: updated, receiptNumber: receipt?.receipt_number ?? null });
});
