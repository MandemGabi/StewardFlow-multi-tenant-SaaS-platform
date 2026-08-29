import { useState } from "react";
import { canApproveTransactions, PAYMENT_METHOD_LABELS, type Transaction } from "@stewardflow/shared";
import { Button, Card, DataTable, PageHeader, toast, type DataTableColumn } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { usePendingApprovals, useConfirmTransaction } from "../hooks";
import { RejectTransactionDialog } from "../components/reject-transaction-dialog";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

export function PendingApprovalsPage() {
  const { organization, membership } = useCurrentOrganization();
  const canApprove = canApproveTransactions(membership.role);
  const pending = usePendingApprovals(organization.id);
  const confirmTransaction = useConfirmTransaction(organization.id);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  async function onConfirm(transaction: Transaction) {
    try {
      const result = await confirmTransaction.mutateAsync(transaction.id);
      toast.success(
        result.receiptNumber ? `Confirmed — receipt ${result.receiptNumber} generated.` : "Transaction confirmed.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to confirm transaction.");
    }
  }

  const columns: DataTableColumn<Transaction>[] = [
    { key: "date", header: "Date", render: (t) => t.transactionDate },
    { key: "amount", header: "Amount", render: (t) => formatMoney(t.amount, t.currency) },
    { key: "method", header: "Payment method", render: (t) => PAYMENT_METHOD_LABELS[t.paymentMethod] },
    { key: "notes", header: "Notes", render: (t) => t.notes || "—" },
    ...(canApprove
      ? [
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (t: Transaction) => (
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setRejectingId(t.id)}>
                  Reject
                </Button>
                <Button size="sm" onClick={() => onConfirm(t)}>
                  Confirm
                </Button>
              </div>
            ),
          } satisfies DataTableColumn<Transaction>,
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Pending Approvals"
        description="Contributions entered by Data Entry Clerks, waiting to be confirmed or rejected."
      />
      <Card>
        <DataTable
          columns={columns}
          data={pending.data ?? []}
          rowKey={(t) => t.id}
          isLoading={pending.isLoading}
          emptyMessage="Nothing pending approval."
        />
      </Card>

      <RejectTransactionDialog
        transactionId={rejectingId}
        open={rejectingId !== null}
        onOpenChange={(open) => !open && setRejectingId(null)}
      />
    </div>
  );
}
