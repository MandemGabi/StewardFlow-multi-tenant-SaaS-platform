import type { TypedSupabaseClient } from "@stewardflow/supabase-client";

export interface DashboardStats {
  totalContributors: number;
  activeCampaigns: number;
  totalCommitments: number;
  totalOutstanding: number;
  totalRaised: number;
  pendingApprovals: number;
  notificationsSent: number;
  notificationsPending: number;
  notificationsFailed: number;
}

export async function fetchDashboardStats(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<DashboardStats> {
  const [
    { count: totalContributors },
    { count: activeCampaigns },
    { count: totalCommitments },
    { count: pendingApprovals },
    { data: outstandingRows },
    { data: raisedRows },
    { data: notificationRows },
  ] = await Promise.all([
    supabase
      .from("contributors")
      .select("*", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("is_active", true),
    supabase
      .from("campaigns")
      .select("*", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("status", "active"),
    supabase
      .from("commitments")
      .select("*", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("status", "active"),
    supabase
      .from("transactions")
      .select("*", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("status", "pending"),
    supabase
      .from("commitment_progress")
      .select("outstanding_balance")
      .eq("organization_id", organizationId)
      .eq("status", "active"),
    supabase.from("campaign_progress").select("confirmed_total").eq("organization_id", organizationId),
    supabase.from("notification_queue").select("status").eq("organization_id", organizationId),
  ]);

  const totalOutstanding = (outstandingRows ?? []).reduce(
    (sum, row) => sum + Number(row.outstanding_balance ?? 0),
    0,
  );
  const totalRaised = (raisedRows ?? []).reduce((sum, row) => sum + Number(row.confirmed_total ?? 0), 0);

  const notifications = notificationRows ?? [];
  const notificationsSent = notifications.filter((n) => n.status === "sent").length;
  const notificationsPending = notifications.filter((n) => n.status === "pending" || n.status === "retrying").length;
  const notificationsFailed = notifications.filter((n) => n.status === "failed").length;

  return {
    totalContributors: totalContributors ?? 0,
    activeCampaigns: activeCampaigns ?? 0,
    totalCommitments: totalCommitments ?? 0,
    totalOutstanding,
    totalRaised,
    pendingApprovals: pendingApprovals ?? 0,
    notificationsSent,
    notificationsPending,
    notificationsFailed,
  };
}

export interface CampaignProgressChartRow {
  campaignId: string;
  name: string;
  confirmedTotal: number;
  goalAmount: number | null;
}

export async function fetchTopCampaignsProgress(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<CampaignProgressChartRow[]> {
  const { data: campaigns, error: campaignsError } = await supabase
    .from("campaigns")
    .select("id, name, goal_amount")
    .eq("organization_id", organizationId)
    .in("status", ["active", "completed"])
    .order("start_date", { ascending: false })
    .limit(5);
  if (campaignsError) throw campaignsError;
  if (!campaigns || campaigns.length === 0) return [];

  const { data: progress, error: progressError } = await supabase
    .from("campaign_progress")
    .select("campaign_id, confirmed_total")
    .in(
      "campaign_id",
      campaigns.map((c) => c.id),
    );
  if (progressError) throw progressError;

  const totalByCampaign = new Map((progress ?? []).map((p) => [p.campaign_id, Number(p.confirmed_total ?? 0)]));

  return campaigns.map((campaign) => ({
    campaignId: campaign.id,
    name: campaign.name,
    confirmedTotal: totalByCampaign.get(campaign.id) ?? 0,
    goalAmount: campaign.goal_amount,
  }));
}
