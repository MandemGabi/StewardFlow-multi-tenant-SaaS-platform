import { useParams } from "react-router-dom";
import { Printer } from "lucide-react";
import { Button, Card, CardContent, PageHeader, Separator, Skeleton } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useReceipt } from "../hooks";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

export function ReceiptDetailPage() {
  const { receiptId } = useParams<{ receiptId: string }>();
  const { organization } = useCurrentOrganization();
  const receipt = useReceipt(receiptId);

  if (receipt.isLoading || !receipt.data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const r = receipt.data;

  return (
    <div>
      <PageHeader
        title={`Receipt ${r.receiptNumber}`}
        actions={
          <Button className="no-print" onClick={() => window.print()}>
            <Printer />
            Print / Save as PDF
          </Button>
        }
      />

      <Card className="print-area mx-auto max-w-xl">
        <CardContent className="flex flex-col gap-6 p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {organization.branding.logoUrl ? (
                <img src={organization.branding.logoUrl} alt="" className="size-12 rounded object-contain" />
              ) : null}
              <div>
                <p className="font-semibold">{organization.name}</p>
                <p className="text-sm text-muted-foreground">{organization.contactEmail}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Receipt No.</p>
              <p className="font-mono font-semibold">{r.receiptNumber}</p>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Contributor</p>
              <p className="font-medium">{r.contributorName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Date</p>
              <p className="font-medium">{r.transactionDate}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Campaign</p>
              <p className="font-medium">{r.campaignName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Issued</p>
              <p className="font-medium">{new Date(r.issuedAt).toLocaleString()}</p>
            </div>
          </div>

          <Separator />

          <div className="flex items-baseline justify-between">
            <span className="text-lg font-semibold">Amount</span>
            <span className="text-2xl font-bold">{formatMoney(r.amount, r.currency)}</span>
          </div>

          {organization.branding.receiptFooter ? (
            <>
              <Separator />
              <p className="text-center text-sm text-muted-foreground">{organization.branding.receiptFooter}</p>
            </>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
