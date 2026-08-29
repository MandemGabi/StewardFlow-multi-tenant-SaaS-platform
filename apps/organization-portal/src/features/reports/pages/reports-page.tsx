import { useState } from "react";
import {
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
import type { ExportColumn } from "@stewardflow/shared";
import { useCurrentOrganization } from "../../../app/organization-context";
import {
  useCampaignSummaryReport,
  useCollectionsReport,
  useContributionStatementsReport,
  useContributorStatementsReport,
  useOutstandingCommitmentsReport,
  usePaymentMethodsReport,
} from "../hooks";
import { ReportToolbar } from "../components/report-toolbar";
import type {
  CampaignSummaryRow,
  CollectionRow,
  ContributionStatementRow,
  ContributorStatementRow,
  OutstandingCommitmentRow,
  PaymentMethodRow,
} from "../api";

const REPORT_TYPES = [
  { value: "campaign-summary", label: "Campaign Summary" },
  { value: "contribution-statements", label: "Contribution Statements" },
  { value: "outstanding-commitments", label: "Outstanding Commitments" },
  { value: "daily-collections", label: "Daily Collections" },
  { value: "monthly-collections", label: "Monthly Collections" },
  { value: "payment-methods", label: "Payment Methods" },
  { value: "contributor-statements", label: "Contributor Statements" },
] as const;
type ReportType = (typeof REPORT_TYPES)[number]["value"];

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

function CampaignSummaryReport({ organizationId, currency }: { organizationId: string; currency: string }) {
  const report = useCampaignSummaryReport(organizationId);
  const columns: DataTableColumn<CampaignSummaryRow>[] = [
    { key: "name", header: "Campaign", render: (r) => r.name },
    { key: "status", header: "Status", render: (r) => r.status },
    { key: "raised", header: "Raised", render: (r) => formatMoney(r.confirmedTotal, currency) },
    { key: "goal", header: "Goal", render: (r) => (r.goalAmount ? formatMoney(r.goalAmount, currency) : "—") },
    { key: "contributors", header: "Contributors", render: (r) => r.contributorCount },
    { key: "commitments", header: "Commitments", render: (r) => r.commitmentCount },
  ];
  const exportColumns: ExportColumn<CampaignSummaryRow>[] = [
    { header: "Campaign", accessor: (r) => r.name },
    { header: "Status", accessor: (r) => r.status },
    { header: "Raised", accessor: (r) => r.confirmedTotal },
    { header: "Goal", accessor: (r) => r.goalAmount ?? "" },
    { header: "Contributors", accessor: (r) => r.contributorCount },
    { header: "Commitments", accessor: (r) => r.commitmentCount },
  ];
  return (
    <>
      <ReportToolbar filename="campaign-summary" sheetName="Campaigns" columns={exportColumns} rows={report.data ?? []} />
      <Card className="print-area">
        <DataTable columns={columns} data={report.data ?? []} rowKey={(r) => r.campaignId} isLoading={report.isLoading} />
      </Card>
    </>
  );
}

function ContributionStatementsReport({ organizationId }: { organizationId: string }) {
  const report = useContributionStatementsReport(organizationId);
  const columns: DataTableColumn<ContributionStatementRow>[] = [
    { key: "date", header: "Date", render: (r) => r.transactionDate },
    { key: "contributor", header: "Contributor", render: (r) => r.contributorName },
    { key: "campaign", header: "Campaign", render: (r) => r.campaignName },
    { key: "type", header: "Type", render: (r) => r.transactionType },
    { key: "amount", header: "Amount", render: (r) => formatMoney(r.amount, r.currency) },
  ];
  const exportColumns: ExportColumn<ContributionStatementRow>[] = [
    { header: "Date", accessor: (r) => r.transactionDate },
    { header: "Contributor", accessor: (r) => r.contributorName },
    { header: "Campaign", accessor: (r) => r.campaignName },
    { header: "Type", accessor: (r) => r.transactionType },
    { header: "Amount", accessor: (r) => r.amount },
  ];
  return (
    <>
      <ReportToolbar
        filename="contribution-statements"
        sheetName="Contributions"
        columns={exportColumns}
        rows={report.data ?? []}
      />
      <Card className="print-area">
        <DataTable
          columns={columns}
          data={report.data ?? []}
          rowKey={(r) => r.transactionId}
          isLoading={report.isLoading}
        />
      </Card>
    </>
  );
}

function OutstandingCommitmentsReport({ organizationId }: { organizationId: string }) {
  const report = useOutstandingCommitmentsReport(organizationId);
  const columns: DataTableColumn<OutstandingCommitmentRow>[] = [
    { key: "contributor", header: "Contributor", render: (r) => r.contributorName },
    { key: "campaign", header: "Campaign", render: (r) => r.campaignName },
    { key: "pledged", header: "Pledged", render: (r) => formatMoney(r.pledgedAmount, r.currency) },
    { key: "outstanding", header: "Outstanding", render: (r) => formatMoney(r.outstandingBalance, r.currency) },
  ];
  const exportColumns: ExportColumn<OutstandingCommitmentRow>[] = [
    { header: "Contributor", accessor: (r) => r.contributorName },
    { header: "Campaign", accessor: (r) => r.campaignName },
    { header: "Pledged", accessor: (r) => r.pledgedAmount },
    { header: "Outstanding", accessor: (r) => r.outstandingBalance },
  ];
  return (
    <>
      <ReportToolbar
        filename="outstanding-commitments"
        sheetName="Outstanding"
        columns={exportColumns}
        rows={report.data ?? []}
      />
      <Card className="print-area">
        <DataTable
          columns={columns}
          data={report.data ?? []}
          rowKey={(r) => r.commitmentId}
          isLoading={report.isLoading}
        />
      </Card>
    </>
  );
}

function CollectionsReport({ organizationId, groupBy, currency }: { organizationId: string; groupBy: "day" | "month"; currency: string }) {
  const report = useCollectionsReport(organizationId, groupBy);
  const columns: DataTableColumn<CollectionRow>[] = [
    { key: "period", header: groupBy === "day" ? "Date" : "Month", render: (r) => r.period },
    { key: "total", header: "Total", render: (r) => formatMoney(r.total, currency) },
  ];
  const exportColumns: ExportColumn<CollectionRow>[] = [
    { header: groupBy === "day" ? "Date" : "Month", accessor: (r) => r.period },
    { header: "Total", accessor: (r) => r.total },
  ];
  return (
    <>
      <ReportToolbar
        filename={`${groupBy}-collections`}
        sheetName="Collections"
        columns={exportColumns}
        rows={report.data ?? []}
      />
      <Card className="print-area">
        <DataTable columns={columns} data={report.data ?? []} rowKey={(r) => r.period} isLoading={report.isLoading} />
      </Card>
    </>
  );
}

function PaymentMethodsReport({ organizationId, currency }: { organizationId: string; currency: string }) {
  const report = usePaymentMethodsReport(organizationId);
  const columns: DataTableColumn<PaymentMethodRow>[] = [
    { key: "method", header: "Payment method", render: (r) => r.paymentMethod },
    { key: "count", header: "Count", render: (r) => r.count },
    { key: "total", header: "Total", render: (r) => formatMoney(r.total, currency) },
  ];
  const exportColumns: ExportColumn<PaymentMethodRow>[] = [
    { header: "Payment method", accessor: (r) => r.paymentMethod },
    { header: "Count", accessor: (r) => r.count },
    { header: "Total", accessor: (r) => r.total },
  ];
  return (
    <>
      <ReportToolbar filename="payment-methods" sheetName="Payment Methods" columns={exportColumns} rows={report.data ?? []} />
      <Card className="print-area">
        <DataTable
          columns={columns}
          data={report.data ?? []}
          rowKey={(r) => r.paymentMethod}
          isLoading={report.isLoading}
        />
      </Card>
    </>
  );
}

function ContributorStatementsReport({ organizationId, currency }: { organizationId: string; currency: string }) {
  const report = useContributorStatementsReport(organizationId);
  const columns: DataTableColumn<ContributorStatementRow>[] = [
    { key: "contributor", header: "Contributor", render: (r) => r.displayName },
    { key: "given", header: "Total given", render: (r) => formatMoney(r.totalConfirmed, currency) },
    { key: "outstanding", header: "Outstanding", render: (r) => formatMoney(r.totalOutstanding, currency) },
  ];
  const exportColumns: ExportColumn<ContributorStatementRow>[] = [
    { header: "Contributor", accessor: (r) => r.displayName },
    { header: "Total given", accessor: (r) => r.totalConfirmed },
    { header: "Outstanding", accessor: (r) => r.totalOutstanding },
  ];
  return (
    <>
      <ReportToolbar
        filename="contributor-statements"
        sheetName="Contributors"
        columns={exportColumns}
        rows={report.data ?? []}
      />
      <Card className="print-area">
        <DataTable
          columns={columns}
          data={report.data ?? []}
          rowKey={(r) => r.contributorId}
          isLoading={report.isLoading}
        />
      </Card>
    </>
  );
}

export function ReportsPage() {
  const { organization } = useCurrentOrganization();
  const [reportType, setReportType] = useState<ReportType>("campaign-summary");

  return (
    <div>
      <PageHeader title="Reports" description="Real-time reports generated directly from your transaction history." />

      <div className="no-print mb-4">
        <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REPORT_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {reportType === "campaign-summary" ? (
        <CampaignSummaryReport organizationId={organization.id} currency={organization.currency} />
      ) : null}
      {reportType === "contribution-statements" ? (
        <ContributionStatementsReport organizationId={organization.id} />
      ) : null}
      {reportType === "outstanding-commitments" ? (
        <OutstandingCommitmentsReport organizationId={organization.id} />
      ) : null}
      {reportType === "daily-collections" ? (
        <CollectionsReport organizationId={organization.id} groupBy="day" currency={organization.currency} />
      ) : null}
      {reportType === "monthly-collections" ? (
        <CollectionsReport organizationId={organization.id} groupBy="month" currency={organization.currency} />
      ) : null}
      {reportType === "payment-methods" ? (
        <PaymentMethodsReport organizationId={organization.id} currency={organization.currency} />
      ) : null}
      {reportType === "contributor-statements" ? (
        <ContributorStatementsReport organizationId={organization.id} currency={organization.currency} />
      ) : null}
    </div>
  );
}
