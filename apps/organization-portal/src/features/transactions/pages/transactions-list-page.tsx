import { useState } from "react";
import {
  canApproveTransactions,
  PAYMENT_METHOD_LABELS,
  TRANSACTION_STATUSES,
  TRANSACTION_STATUS_LABELS,
  type Transaction,
  type TransactionStatus,
} from "@stewardflow/shared";
import {
  Button,
  Card,
  DataTable,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type DataTableColumn,
} from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useTransactions } from "../hooks";
import { RecordTransactionDialog } from "../components/record-transaction-dialog";
import { CreateAdjustmentDialog } from "../components/create-adjustment-dialog";
import { TransactionStatusBadge } from "../components/transaction-status-badge";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

export function TransactionsListPage() {
  const { organization, membership } = useCurrentOrganization();
  const canCorrect = canApproveTransactions(membership.role);
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | "all">("all");
  const [correctingTransaction, setCorrectingTransaction] = useState<Transaction | null>(null);

  const transactions = useTransactions(organization.id, {
    status: statusFilter === "all" ? undefined : statusFilter,
  });

  const columns: DataTableColumn<Transaction>[] = [
    { key: "date", header: "Date", render: (t) => t.transactionDate },
    {
      key: "amount",
      header: "Amount",
      render: (t) => (
        <span className={t.amount < 0 ? "text-destructive" : undefined}>{formatMoney(t.amount, t.currency)}</span>
      ),
    },
    { key: "type", header: "Type", render: (t) => t.transactionType },
    { key: "method", header: "Method", render: (t) => PAYMENT_METHOD_LABELS[t.paymentMethod] },
    { key: "status", header: "Status", render: (t) => <TransactionStatusBadge status={t.status} /> },
    ...(canCorrect
      ? [
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (t: Transaction) =>
              t.status === "confirmed" && t.transactionType === "contribution" ? (
                <Button size="sm" variant="outline" onClick={() => setCorrectingTransaction(t)}>
                  Correct
                </Button>
              ) : null,
          } satisfies DataTableColumn<Transaction>,
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="The full contribution ledger for your organization."
        actions={<RecordTransactionDialog />}
      />

      <div className="mb-4">
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TransactionStatus | "all")}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {TRANSACTION_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {TRANSACTION_STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <DataTable
          columns={columns}
          data={transactions.data ?? []}
          rowKey={(t) => t.id}
          isLoading={transactions.isLoading}
          emptyMessage="No transactions yet."
        />
      </Card>

      <CreateAdjustmentDialog
        transaction={correctingTransaction}
        open={correctingTransaction !== null}
        onOpenChange={(open) => !open && setCorrectingTransaction(null)}
      />
    </div>
  );
}
