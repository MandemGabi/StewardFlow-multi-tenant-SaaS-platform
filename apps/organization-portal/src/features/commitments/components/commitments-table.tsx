import type { Commitment } from "@stewardflow/shared";
import { COMMITMENT_STATUS_LABELS } from "@stewardflow/shared";
import { Badge, DataTable, Skeleton, type DataTableColumn } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useCampaigns } from "../../campaigns/hooks";
import { useContributors } from "../../contributors/hooks";
import { useCommitmentProgressMap } from "../hooks";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}

const STATUS_VARIANT: Record<Commitment["status"], "secondary" | "success" | "outline"> = {
  active: "success",
  completed: "outline",
  cancelled: "secondary",
};

export function CommitmentsTable({
  commitments,
  isLoading,
  mode,
}: {
  commitments: Commitment[];
  isLoading: boolean;
  mode: "by-campaign" | "by-contributor";
}) {
  const { organization } = useCurrentOrganization();
  const campaigns = useCampaigns(organization.id);
  const contributors = useContributors(organization.id);
  const progressMap = useCommitmentProgressMap(commitments.map((c) => c.id));

  const campaignNameById = new Map((campaigns.data ?? []).map((c) => [c.id, c.name]));
  const contributorNameById = new Map((contributors.data ?? []).map((c) => [c.id, c.displayName]));

  const columns: DataTableColumn<Commitment>[] = [
    {
      key: "entity",
      header: mode === "by-campaign" ? "Contributor" : "Campaign",
      render: (c) =>
        mode === "by-campaign"
          ? (contributorNameById.get(c.contributorId) ?? "—")
          : (campaignNameById.get(c.campaignId) ?? "—"),
    },
    { key: "pledged", header: "Pledged", render: (c) => formatMoney(c.pledgedAmount, c.currency) },
    {
      key: "outstanding",
      header: "Outstanding",
      render: (c) => {
        const progress = progressMap.data?.get(c.id);
        return progress ? (
          formatMoney(progress.outstandingBalance, c.currency)
        ) : (
          <Skeleton className="h-4 w-20" />
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (c) => <Badge variant={STATUS_VARIANT[c.status]}>{COMMITMENT_STATUS_LABELS[c.status]}</Badge>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={commitments}
      rowKey={(c) => c.id}
      isLoading={isLoading}
      emptyMessage="No commitments yet."
    />
  );
}
