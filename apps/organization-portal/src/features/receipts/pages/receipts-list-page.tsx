import { useNavigate } from "react-router-dom";
import { Card, DataTable, PageHeader, type DataTableColumn } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useReceipts } from "../hooks";
import type { ReceiptListItem } from "../api";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

export function ReceiptsListPage() {
  const { organization } = useCurrentOrganization();
  const navigate = useNavigate();
  const receipts = useReceipts(organization.id);

  const columns: DataTableColumn<ReceiptListItem>[] = [
    { key: "number", header: "Receipt #", render: (r) => <span className="font-medium">{r.receiptNumber}</span> },
    { key: "contributor", header: "Contributor", render: (r) => r.contributorName },
    { key: "campaign", header: "Campaign", render: (r) => r.campaignName },
    { key: "amount", header: "Amount", render: (r) => formatMoney(r.amount, r.currency) },
    { key: "date", header: "Date", render: (r) => r.transactionDate },
  ];

  return (
    <div>
      <PageHeader title="Receipts" description="One receipt per confirmed contribution, generated automatically." />
      <Card>
        <DataTable
          columns={columns}
          data={receipts.data ?? []}
          rowKey={(r) => r.id}
          isLoading={receipts.isLoading}
          onRowClick={(r) => navigate(`/receipts/${r.id}`)}
          emptyMessage="No receipts yet."
        />
      </Card>
    </div>
  );
}
