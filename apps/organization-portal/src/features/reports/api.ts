import type { TypedSupabaseClient } from "@stewardflow/supabase-client";

export interface CampaignSummaryRow {
  campaignId: string;
  name: string;
  status: string;
  goalAmount: number | null;
  confirmedTotal: number;
  contributorCount: number;
  commitmentCount: number;
}

export async function fetchCampaignSummaryReport(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<CampaignSummaryRow[]> {
  const { data: campaigns, error } = await supabase
    .from("campaigns")
    .select("id, name, status, goal_amount")
    .eq("organization_id", organizationId)
    .order("start_date", { ascending: false });
  if (error) throw error;
  if (!campaigns || campaigns.length === 0) return [];

  const { data: progress, error: progressError } = await supabase
    .from("campaign_progress")
    .select("campaign_id, confirmed_total, contributor_count, commitment_count")
    .in(
      "campaign_id",
      campaigns.map((c) => c.id),
    );
  if (progressError) throw progressError;

  const progressById = new Map((progress ?? []).map((p) => [p.campaign_id, p]));

  return campaigns.map((c) => {
    const p = progressById.get(c.id);
    return {
      campaignId: c.id,
      name: c.name,
      status: c.status,
      goalAmount: c.goal_amount,
      confirmedTotal: Number(p?.confirmed_total ?? 0),
      contributorCount: Number(p?.contributor_count ?? 0),
      commitmentCount: Number(p?.commitment_count ?? 0),
    };
  });
}

export interface OutstandingCommitmentRow {
  commitmentId: string;
  contributorName: string;
  campaignName: string;
  pledgedAmount: number;
  outstandingBalance: number;
  currency: string;
}

export async function fetchOutstandingCommitmentsReport(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<OutstandingCommitmentRow[]> {
  // commitment_progress is a view — PostgREST can't embed relationships
  // through it (no FK metadata on a view), so fetch progress and the
  // underlying commitments (which do have real FKs) separately and join
  // client-side.
  const { data: progress, error: progressError } = await supabase
    .from("commitment_progress")
    .select("commitment_id, pledged_amount, outstanding_balance")
    .eq("organization_id", organizationId)
    .eq("status", "active")
    .gt("outstanding_balance", 0);
  if (progressError) throw progressError;
  // commitment_id is the view's GROUP BY key (commitments.id, a non-null
  // primary key), so it's never actually null at runtime — the view's
  // generated Row type just can't express that.
  const rows = (progress ?? []).filter((p): p is typeof p & { commitment_id: string } => p.commitment_id !== null);
  if (rows.length === 0) return [];

  const { data: commitments, error: commitmentsError } = await supabase
    .from("commitments")
    .select("id, currency, contributors(display_name), campaigns(name)")
    .in(
      "id",
      rows.map((p) => p.commitment_id),
    );
  if (commitmentsError) throw commitmentsError;

  const commitmentById = new Map(
    ((commitments ?? []) as unknown as {
      id: string;
      currency: string;
      contributors: { display_name: string } | null;
      campaigns: { name: string } | null;
    }[]).map((c) => [c.id, c]),
  );

  return rows.map((p) => {
    const commitment = commitmentById.get(p.commitment_id);
    return {
      commitmentId: p.commitment_id,
      contributorName: commitment?.contributors?.display_name ?? "—",
      campaignName: commitment?.campaigns?.name ?? "—",
      pledgedAmount: Number(p.pledged_amount),
      outstandingBalance: Number(p.outstanding_balance),
      currency: commitment?.currency ?? "",
    };
  });
}

export interface CollectionRow {
  period: string;
  total: number;
}

async function fetchConfirmedTransactionDates(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<{ transaction_date: string; amount: number }[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("transaction_date, amount")
    .eq("organization_id", organizationId)
    .eq("status", "confirmed");
  if (error) throw error;
  return data ?? [];
}

export async function fetchCollectionsReport(
  supabase: TypedSupabaseClient,
  organizationId: string,
  groupBy: "day" | "month",
): Promise<CollectionRow[]> {
  const rows = await fetchConfirmedTransactionDates(supabase, organizationId);
  const totals = new Map<string, number>();
  for (const row of rows) {
    const period = groupBy === "day" ? row.transaction_date : row.transaction_date.slice(0, 7);
    totals.set(period, (totals.get(period) ?? 0) + Number(row.amount));
  }
  return [...totals.entries()]
    .map(([period, total]) => ({ period, total }))
    .sort((a, b) => b.period.localeCompare(a.period));
}

export interface PaymentMethodRow {
  paymentMethod: string;
  total: number;
  count: number;
}

export async function fetchPaymentMethodsReport(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<PaymentMethodRow[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("payment_method, amount")
    .eq("organization_id", organizationId)
    .eq("status", "confirmed");
  if (error) throw error;

  const totals = new Map<string, { total: number; count: number }>();
  for (const row of data ?? []) {
    const existing = totals.get(row.payment_method) ?? { total: 0, count: 0 };
    existing.total += Number(row.amount);
    existing.count += 1;
    totals.set(row.payment_method, existing);
  }
  return [...totals.entries()].map(([paymentMethod, v]) => ({ paymentMethod, ...v }));
}

export interface ContributionStatementRow {
  transactionId: string;
  transactionDate: string;
  contributorName: string;
  campaignName: string;
  amount: number;
  currency: string;
  transactionType: string;
}

export async function fetchContributionStatementsReport(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<ContributionStatementRow[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("id, transaction_date, amount, currency, transaction_type, contributors(display_name), campaigns(name)")
    .eq("organization_id", organizationId)
    .eq("status", "confirmed")
    .order("transaction_date", { ascending: false })
    .limit(500);
  if (error) throw error;

  return ((data ?? []) as unknown as {
    id: string;
    transaction_date: string;
    amount: number;
    currency: string;
    transaction_type: string;
    contributors: { display_name: string } | null;
    campaigns: { name: string } | null;
  }[]).map((row) => ({
    transactionId: row.id,
    transactionDate: row.transaction_date,
    contributorName: row.contributors?.display_name ?? "—",
    campaignName: row.campaigns?.name ?? "—",
    amount: Number(row.amount),
    currency: row.currency,
    transactionType: row.transaction_type,
  }));
}

export interface ContributorStatementRow {
  contributorId: string;
  displayName: string;
  totalConfirmed: number;
  totalOutstanding: number;
}

export async function fetchContributorStatementsReport(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<ContributorStatementRow[]> {
  // contributor_summary is a view (no FK metadata for PostgREST to embed
  // through), but it does carry organization_id as a plain column, so we
  // can filter directly and join display names from contributors client-side.
  const { data: summaries, error: summaryError } = await supabase
    .from("contributor_summary")
    .select("contributor_id, total_confirmed, total_outstanding")
    .eq("organization_id", organizationId);
  if (summaryError) throw summaryError;
  // contributor_id is the view's GROUP BY key (contributors.id, a non-null
  // primary key), so it's never actually null at runtime — the view's
  // generated Row type just can't express that.
  const rows = (summaries ?? []).filter((s): s is typeof s & { contributor_id: string } => s.contributor_id !== null);
  if (rows.length === 0) return [];

  const { data: contributors, error: contributorsError } = await supabase
    .from("contributors")
    .select("id, display_name")
    .in(
      "id",
      rows.map((s) => s.contributor_id),
    );
  if (contributorsError) throw contributorsError;

  const nameById = new Map((contributors ?? []).map((c) => [c.id, c.display_name]));

  return rows
    .map((s) => ({
      contributorId: s.contributor_id,
      displayName: nameById.get(s.contributor_id) ?? "—",
      totalConfirmed: Number(s.total_confirmed),
      totalOutstanding: Number(s.total_outstanding),
    }))
    .sort((a, b) => b.totalConfirmed - a.totalConfirmed);
}
