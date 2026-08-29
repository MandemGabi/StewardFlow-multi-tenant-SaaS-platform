import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapCampaignProgressRow,
  mapCampaignRow,
  type Campaign,
  type CampaignInput,
  type CampaignProgress,
} from "@stewardflow/shared";

export async function fetchCampaigns(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<Campaign[]> {
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .eq("organization_id", organizationId)
    .order("start_date", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapCampaignRow);
}

export async function fetchCampaign(supabase: TypedSupabaseClient, id: string): Promise<Campaign> {
  const { data, error } = await supabase.from("campaigns").select("*").eq("id", id).single();
  if (error) throw error;
  return mapCampaignRow(data);
}

export async function fetchCampaignProgress(
  supabase: TypedSupabaseClient,
  campaignId: string,
): Promise<CampaignProgress> {
  const { data, error } = await supabase
    .from("campaign_progress")
    .select("*")
    .eq("campaign_id", campaignId)
    .maybeSingle();
  if (error) throw error;
  return data
    ? mapCampaignProgressRow(data)
    : { campaignId, confirmedTotal: 0, contributorCount: 0, commitmentCount: 0 };
}

export async function createCampaign(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: CampaignInput,
  createdBy: string,
): Promise<Campaign> {
  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      organization_id: organizationId,
      name: input.name,
      description: input.description || null,
      goal_amount: input.goalAmount ?? null,
      currency: input.currency,
      start_date: input.startDate,
      end_date: input.endDate || null,
      status: input.status,
      created_by: createdBy,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapCampaignRow(data);
}

export async function updateCampaign(
  supabase: TypedSupabaseClient,
  id: string,
  input: CampaignInput,
): Promise<Campaign> {
  const { data, error } = await supabase
    .from("campaigns")
    .update({
      name: input.name,
      description: input.description || null,
      goal_amount: input.goalAmount ?? null,
      currency: input.currency,
      start_date: input.startDate,
      end_date: input.endDate || null,
      status: input.status,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapCampaignRow(data);
}
