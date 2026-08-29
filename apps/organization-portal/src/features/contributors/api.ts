import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapContributorRow,
  mapContributorSummaryRow,
  mapContributorTypeRow,
  type Contributor,
  type ContributorInput,
  type ContributorSummary,
  type ContributorType,
  type CreateContributorTypeInput,
} from "@stewardflow/shared";

export async function fetchContributorTypes(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<ContributorType[]> {
  const { data, error } = await supabase
    .from("contributor_types")
    .select("*")
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapContributorTypeRow);
}

export async function createContributorType(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: CreateContributorTypeInput,
): Promise<ContributorType> {
  const { data, error } = await supabase
    .from("contributor_types")
    .insert({ organization_id: organizationId, name: input.name })
    .select("*")
    .single();
  if (error) throw error;
  return mapContributorTypeRow(data);
}

export interface ContributorFilters {
  search?: string;
  contributorTypeId?: string;
  isActive?: boolean;
}

export async function fetchContributors(
  supabase: TypedSupabaseClient,
  organizationId: string,
  filters: ContributorFilters = {},
): Promise<Contributor[]> {
  let query = supabase.from("contributors").select("*").eq("organization_id", organizationId);

  if (filters.contributorTypeId) {
    query = query.eq("contributor_type_id", filters.contributorTypeId);
  }
  if (filters.isActive !== undefined) {
    query = query.eq("is_active", filters.isActive);
  }
  if (filters.search) {
    query = query.or(
      `display_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`,
    );
  }

  const { data, error } = await query.order("display_name", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapContributorRow);
}

export async function fetchContributor(
  supabase: TypedSupabaseClient,
  id: string,
): Promise<Contributor> {
  const { data, error } = await supabase.from("contributors").select("*").eq("id", id).single();
  if (error) throw error;
  return mapContributorRow(data);
}

export async function fetchContributorSummary(
  supabase: TypedSupabaseClient,
  contributorId: string,
): Promise<ContributorSummary> {
  const { data, error } = await supabase
    .from("contributor_summary")
    .select("*")
    .eq("contributor_id", contributorId)
    .maybeSingle();
  if (error) throw error;
  return data
    ? mapContributorSummaryRow(data)
    : { contributorId, totalConfirmed: 0, totalOutstanding: 0 };
}

export async function createContributor(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: ContributorInput,
  createdBy: string,
): Promise<Contributor> {
  const { data, error } = await supabase
    .from("contributors")
    .insert({
      organization_id: organizationId,
      contributor_type_id: input.contributorTypeId,
      display_name: input.displayName,
      first_name: input.firstName || null,
      last_name: input.lastName || null,
      email: input.email || null,
      phone: input.phone || null,
      address: input.address || null,
      is_anonymous: input.isAnonymous,
      notes: input.notes || null,
      created_by: createdBy,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapContributorRow(data);
}

export async function updateContributor(
  supabase: TypedSupabaseClient,
  id: string,
  input: ContributorInput,
): Promise<Contributor> {
  const { data, error } = await supabase
    .from("contributors")
    .update({
      contributor_type_id: input.contributorTypeId,
      display_name: input.displayName,
      first_name: input.firstName || null,
      last_name: input.lastName || null,
      email: input.email || null,
      phone: input.phone || null,
      address: input.address || null,
      is_anonymous: input.isAnonymous,
      notes: input.notes || null,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapContributorRow(data);
}

export async function setContributorActive(
  supabase: TypedSupabaseClient,
  id: string,
  isActive: boolean,
): Promise<Contributor> {
  const { data, error } = await supabase
    .from("contributors")
    .update({ is_active: isActive })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapContributorRow(data);
}
