import { TRANSACTION_STATUS_LABELS, type TransactionStatus } from "@stewardflow/shared";
import { Badge, type BadgeProps } from "@stewardflow/ui";

const VARIANT_BY_STATUS: Record<TransactionStatus, BadgeProps["variant"]> = {
  pending: "secondary",
  confirmed: "success",
  rejected: "destructive",
};

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  return <Badge variant={VARIANT_BY_STATUS[status]}>{TRANSACTION_STATUS_LABELS[status]}</Badge>;
}
