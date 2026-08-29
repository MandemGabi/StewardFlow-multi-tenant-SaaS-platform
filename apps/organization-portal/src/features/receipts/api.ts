import type { TypedSupabaseClient } from "@stewardflow/supabase-client";

export interface ReceiptListItem {
  id: string;
  receiptNumber: string;
  issuedAt: string;
  transactionId: string;
  amount: number;
  currency: string;
  transactionDate: string;
  contributorName: string;
  campaignName: string;
}

interface ReceiptJoinRow {
  id: string;
  receipt_number: string;
  issued_at: string;
  transaction_id: string;
  transactions: {
    amount: number;
    currency: string;
    transaction_date: string;
    contributors: { display_name: string } | null;
    campaigns: { name: string } | null;
  } | null;
}

function mapReceiptListItem(row: ReceiptJoinRow): ReceiptListItem {
  return {
    id: row.id,
    receiptNumber: row.receipt_number,
    issuedAt: row.issued_at,
    transactionId: row.transaction_id,
    amount: row.transactions?.amount ?? 0,
    currency: row.transactions?.currency ?? "",
    transactionDate: row.transactions?.transaction_date ?? "",
    contributorName: row.transactions?.contributors?.display_name ?? "—",
    campaignName: row.transactions?.campaigns?.name ?? "—",
  };
}

const RECEIPT_SELECT =
  "id, receipt_number, issued_at, transaction_id, transactions(amount, currency, transaction_date, contributors(display_name), campaigns(name))";

export async function fetchReceipts(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<ReceiptListItem[]> {
  const { data, error } = await supabase
    .from("receipts")
    .select(RECEIPT_SELECT)
    .eq("organization_id", organizationId)
    .order("issued_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as ReceiptJoinRow[]).map(mapReceiptListItem);
}

export async function fetchReceiptByTransaction(
  supabase: TypedSupabaseClient,
  transactionId: string,
): Promise<ReceiptListItem | null> {
  const { data, error } = await supabase
    .from("receipts")
    .select(RECEIPT_SELECT)
    .eq("transaction_id", transactionId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapReceiptListItem(data as unknown as ReceiptJoinRow) : null;
}

export async function fetchReceipt(
  supabase: TypedSupabaseClient,
  id: string,
): Promise<ReceiptListItem> {
  const { data, error } = await supabase.from("receipts").select(RECEIPT_SELECT).eq("id", id).single();
  if (error) throw error;
  return mapReceiptListItem(data as unknown as ReceiptJoinRow);
}
