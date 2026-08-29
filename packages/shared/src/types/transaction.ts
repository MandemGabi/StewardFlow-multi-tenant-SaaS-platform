import type { Database } from "../database.types";

export const TRANSACTION_STATUSES = ["pending", "confirmed", "rejected"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  rejected: "Rejected",
};

export const TRANSACTION_TYPES = ["contribution", "reversal", "adjustment"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const PAYMENT_METHODS = [
  "cash",
  "bank_transfer",
  "card",
  "mobile_money",
  "cheque",
  "other",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  bank_transfer: "Bank Transfer",
  card: "Card",
  mobile_money: "Mobile Money",
  cheque: "Cheque",
  other: "Other",
};

type TransactionRow = Database["public"]["Tables"]["transactions"]["Row"];

export interface Transaction {
  id: string;
  organizationId: string;
  campaignId: string;
  commitmentId: string | null;
  contributorId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  transactionType: TransactionType;
  referenceTransactionId: string | null;
  transactionDate: string;
  notes: string | null;
  recordedBy: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  rejectedBy: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export function mapTransactionRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    organizationId: row.organization_id,
    campaignId: row.campaign_id,
    commitmentId: row.commitment_id,
    contributorId: row.contributor_id,
    amount: row.amount,
    currency: row.currency,
    paymentMethod: row.payment_method,
    status: row.status,
    transactionType: row.transaction_type,
    referenceTransactionId: row.reference_transaction_id,
    transactionDate: row.transaction_date,
    notes: row.notes,
    recordedBy: row.recorded_by,
    confirmedBy: row.confirmed_by,
    confirmedAt: row.confirmed_at,
    rejectedBy: row.rejected_by,
    rejectedAt: row.rejected_at,
    rejectionReason: row.rejection_reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
