import { invokeFunction, type TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapTransactionRow,
  type CreateAdjustmentInput,
  type RecordTransactionInput,
  type Transaction,
  type TransactionStatus,
} from "@stewardflow/shared";

export interface TransactionFilters {
  status?: TransactionStatus;
  campaignId?: string;
  contributorId?: string;
}

export async function fetchTransactions(
  supabase: TypedSupabaseClient,
  organizationId: string,
  filters: TransactionFilters = {},
): Promise<Transaction[]> {
  let query = supabase.from("transactions").select("*").eq("organization_id", organizationId);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.campaignId) query = query.eq("campaign_id", filters.campaignId);
  if (filters.contributorId) query = query.eq("contributor_id", filters.contributorId);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapTransactionRow);
}

export async function fetchPendingApprovals(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<Transaction[]> {
  return fetchTransactions(supabase, organizationId, { status: "pending" });
}

export async function recordTransaction(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: RecordTransactionInput,
  recordedBy: string,
): Promise<Transaction> {
  const { data, error } = await supabase
    .from("transactions")
    .insert({
      organization_id: organizationId,
      campaign_id: input.campaignId,
      commitment_id: input.commitmentId || null,
      contributor_id: input.contributorId,
      amount: input.amount,
      currency: input.currency,
      payment_method: input.paymentMethod,
      status: input.confirmImmediately ? "confirmed" : "pending",
      transaction_type: "contribution",
      transaction_date: input.transactionDate,
      notes: input.notes || null,
      recorded_by: recordedBy,
      ...(input.confirmImmediately
        ? { confirmed_by: recordedBy, confirmed_at: new Date().toISOString() }
        : {}),
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapTransactionRow(data);
}

export async function confirmTransaction(
  supabase: TypedSupabaseClient,
  transactionId: string,
): Promise<{ receiptNumber: string | null }> {
  return invokeFunction(supabase, "confirm-transaction", { transactionId });
}

export async function rejectTransaction(
  supabase: TypedSupabaseClient,
  transactionId: string,
  rejectionReason: string,
): Promise<void> {
  await invokeFunction(supabase, "reject-transaction", { transactionId, rejectionReason });
}

export async function createAdjustment(
  supabase: TypedSupabaseClient,
  input: CreateAdjustmentInput,
): Promise<void> {
  await invokeFunction(supabase, "create-adjustment", input);
}
