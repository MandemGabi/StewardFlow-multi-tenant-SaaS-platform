import { useParams } from "react-router-dom";
import { CAMPAIGN_STATUS_LABELS, type Campaign } from "@stewardflow/shared";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, PageHeader, Skeleton } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useCampaign, useCampaignProgress } from "../hooks";
import { CampaignFormDialog } from "../components/campaign-form-dialog";
import { CampaignProgressBar } from "../components/campaign-progress-bar";
import { CommitmentFormDialog } from "../../commitments/components/commitment-form-dialog";
import { CommitmentsTable } from "../../commitments/components/commitments-table";
import { useCommitmentsByCampaign } from "../../commitments/hooks";

const STATUS_VARIANT: Record<Campaign["status"], "secondary" | "success" | "outline" | "destructive"> = {
  draft: "secondary",
  active: "success",
  completed: "outline",
  cancelled: "destructive",
};

export function CampaignDetailPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { organization } = useCurrentOrganization();
  const campaign = useCampaign(organization.id, campaignId);
  const progress = useCampaignProgress(campaignId);

  if (campaign.isLoading || !campaign.data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const c = campaign.data;

  return (
    <div>
      <PageHeader
        title={c.name}
        description={c.description ?? undefined}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={STATUS_VARIANT[c.status]}>{CAMPAIGN_STATUS_LABELS[c.status]}</Badge>
            <CampaignFormDialog
              organizationId={organization.id}
              defaultCurrency={organization.currency}
              campaign={c}
              trigger={<Button variant="outline">Edit</Button>}
            />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <CampaignProgressBar
              confirmedTotal={progress.data?.confirmedTotal ?? 0}
              goalAmount={c.goalAmount}
              currency={c.currency}
            />
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Contributors</p>
                <p className="text-xl font-semibold">{progress.data?.contributorCount ?? 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Active commitments</p>
                <p className="text-xl font-semibold">{progress.data?.commitmentCount ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Start date</span>
              <span className="font-medium">{c.startDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">End date</span>
              <span className="font-medium">{c.endDate ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Currency</span>
              <span className="font-medium">{c.currency}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Commitments</CardTitle>
          <CommitmentFormDialog
            organizationId={organization.id}
            defaultCurrency={c.currency}
            fixedCampaignId={c.id}
          />
        </CardHeader>
        <CardContent className="p-0">
          <CommitmentsTableSection campaignId={c.id} />
        </CardContent>
      </Card>
    </div>
  );
}

function CommitmentsTableSection({ campaignId }: { campaignId: string }) {
  const commitments = useCommitmentsByCampaign(campaignId);
  return (
    <CommitmentsTable commitments={commitments.data ?? []} isLoading={commitments.isLoading} mode="by-campaign" />
  );
}
