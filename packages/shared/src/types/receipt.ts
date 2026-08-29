import type { Database } from "../database.types";

type ReceiptRow = Database["public"]["Tables"]["receipts"]["Row"];

export interface Receipt {
  id: string;
  organizationId: string;
  transactionId: string;
  receiptNumber: string;
  issuedAt: string;
}

export function mapReceiptRow(row: ReceiptRow): Receipt {
  return {
    id: row.id,
    organizationId: row.organization_id,
    transactionId: row.transaction_id,
    receiptNumber: row.receipt_number,
    issuedAt: row.issued_at,
  };
}
