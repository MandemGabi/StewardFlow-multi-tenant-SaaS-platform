import { useNavigate } from "react-router-dom";
import { CAMPAIGN_STATUS_LABELS, type Campaign } from "@stewardflow/shared";
import { Badge, Card, DataTable, PageHeader, type DataTableColumn } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useCampaigns } from "../hooks";
import { CampaignFormDialog } from "../components/campaign-form-dialog";
import { CampaignRowProgress } from "../components/campaign-row-progress";

const STATUS_VARIANT: Record<Campaign["status"], "secondary" | "success" | "outline" | "destructive"> = {
  draft: "secondary",
  active: "success",
  completed: "outline",
  cancelled: "destructive",
};

export function CampaignsListPage() {
  const { organization } = useCurrentOrganization();
  const navigate = useNavigate();
  const campaigns = useCampaigns(organization.id);

  const columns: DataTableColumn<Campaign>[] = [
    { key: "name", header: "Campaign", render: (c) => <span className="font-medium">{c.name}</span> },
    {
      key: "status",
      header: "Status",
      render: (c) => <Badge variant={STATUS_VARIANT[c.status]}>{CAMPAIGN_STATUS_LABELS[c.status]}</Badge>,
    },
    {
      key: "progress",
      header: "Progress",
      className: "min-w-56",
      render: (c) => <CampaignRowProgress campaignId={c.id} goalAmount={c.goalAmount} currency={c.currency} />,
    },
    {
      key: "dates",
      header: "Dates",
      render: (c) => `${c.startDate}${c.endDate ? ` – ${c.endDate}` : ""}`,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Fundraising campaigns your organization is running."
        actions={<CampaignFormDialog organizationId={organization.id} defaultCurrency={organization.currency} />}
      />
      <Card>
        <DataTable
          columns={columns}
          data={campaigns.data ?? []}
          rowKey={(c) => c.id}
          isLoading={campaigns.isLoading}
          onRowClick={(c) => navigate(`/campaigns/${c.id}`)}
          emptyMessage="No campaigns yet. Create your first one to get started."
        />
      </Card>
    </div>
  );
}
