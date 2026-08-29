import { Banknote, ClipboardList, MessageSquareWarning, Megaphone, UsersRound, Wallet2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, PageHeader } from "@stewardflow/ui";
import { useCurrentOrganization } from "../../../app/organization-context";
import { useDashboardStats, useTopCampaignsProgress } from "../hooks";
import { StatTile } from "../components/stat-tile";
import { CampaignProgressChart } from "../components/campaign-progress-chart";

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

export function DashboardPage() {
  const { organization } = useCurrentOrganization();
  const stats = useDashboardStats(organization.id);
  const topCampaigns = useTopCampaignsProgress(organization.id);

  const s = stats.data;

  return (
    <div>
      <PageHeader title="Dashboard" description={`Welcome back to ${organization.name}.`} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatTile
          label="Total raised"
          value={s ? formatMoney(s.totalRaised, organization.currency) : "—"}
          icon={Banknote}
          isLoading={stats.isLoading}
        />
        <StatTile
          label="Outstanding balances"
          value={s ? formatMoney(s.totalOutstanding, organization.currency) : "—"}
          icon={Wallet2}
          isLoading={stats.isLoading}
        />
        <StatTile
          label="Active campaigns"
          value={s ? String(s.activeCampaigns) : "—"}
          icon={Megaphone}
          isLoading={stats.isLoading}
        />
        <StatTile
          label="Total contributors"
          value={s ? String(s.totalContributors) : "—"}
          icon={UsersRound}
          isLoading={stats.isLoading}
        />
        <StatTile
          label="Active commitments"
          value={s ? String(s.totalCommitments) : "—"}
          icon={ClipboardList}
          isLoading={stats.isLoading}
        />
        <StatTile
          label="Pending approvals"
          value={s ? String(s.pendingApprovals) : "—"}
          icon={ClipboardList}
          isLoading={stats.isLoading}
          tone={s && s.pendingApprovals > 0 ? "warning" : "default"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Campaign progress</CardTitle>
          </CardHeader>
          <CardContent>
            <CampaignProgressChart data={topCampaigns.data ?? []} currency={organization.currency} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sent</span>
              <span className="font-medium">{s?.notificationsSent ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pending / retrying</span>
              <span className="font-medium">{s?.notificationsPending ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <MessageSquareWarning className="size-4" />
                Failed
              </span>
              <span className="font-medium">{s?.notificationsFailed ?? "—"}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
