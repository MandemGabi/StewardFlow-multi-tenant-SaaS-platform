import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapCommitmentProgressRow,
  mapCommitmentRow,
  type Commitment,
  type CommitmentInput,
  type CommitmentProgress,
  type CommitmentStatus,
} from "@stewardflow/shared";

export async function fetchCommitmentsByCampaign(
  supabase: TypedSupabaseClient,
  campaignId: string,
): Promise<Commitment[]> {
  const { data, error } = await supabase
    .from("commitments")
    .select("*")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapCommitmentRow);
}

export async function fetchCommitmentsByContributor(
  supabase: TypedSupabaseClient,
  contributorId: string,
): Promise<Commitment[]> {
  const { data, error } = await supabase
    .from("commitments")
    .select("*")
    .eq("contributor_id", contributorId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapCommitmentRow);
}

export async function fetchCommitmentProgressMap(
  supabase: TypedSupabaseClient,
  commitmentIds: string[],
): Promise<Map<string, CommitmentProgress>> {
  if (commitmentIds.length === 0) return new Map();
  const { data, error } = await supabase
    .from("commitment_progress")
    .select("*")
    .in("commitment_id", commitmentIds);
  if (error) throw error;
  const map = new Map<string, CommitmentProgress>();
  for (const row of data ?? []) {
    const progress = mapCommitmentProgressRow(row);
    map.set(progress.commitmentId, progress);
  }
  return map;
}

export async function createCommitment(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: CommitmentInput,
  createdBy: string,
): Promise<Commitment> {
  const { data, error } = await supabase
    .from("commitments")
    .insert({
      organization_id: organizationId,
      campaign_id: input.campaignId,
      contributor_id: input.contributorId,
      pledged_amount: input.pledgedAmount,
      currency: input.currency,
      notes: input.notes || null,
      created_by: createdBy,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapCommitmentRow(data);
}

export async function updateCommitmentStatus(
  supabase: TypedSupabaseClient,
  id: string,
  status: CommitmentStatus,
): Promise<Commitment> {
  const { data, error } = await supabase
    .from("commitments")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapCommitmentRow(data);
}
