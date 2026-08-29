import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { campaignKeys, commitmentKeys, contributorKeys } from "@stewardflow/shared";
import type { CommitmentInput, CommitmentStatus } from "@stewardflow/shared";
import { useSupabase, useUser } from "@stewardflow/supabase-client";
import * as api from "./api";

export function useCommitmentsByCampaign(campaignId: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: commitmentKeys.byCampaign(campaignId),
    queryFn: () => api.fetchCommitmentsByCampaign(supabase, campaignId!),
    enabled: Boolean(campaignId),
  });
}

export function useCommitmentsByContributor(contributorId: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: commitmentKeys.byContributor(contributorId),
    queryFn: () => api.fetchCommitmentsByContributor(supabase, contributorId!),
    enabled: Boolean(contributorId),
  });
}

export function useCommitmentProgressMap(commitmentIds: string[]) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["commitment-progress-map", ...commitmentIds].sort(),
    queryFn: () => api.fetchCommitmentProgressMap(supabase, commitmentIds),
    enabled: commitmentIds.length > 0,
  });
}

export function useCreateCommitment(organizationId: string) {
  const supabase = useSupabase();
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CommitmentInput) => api.createCommitment(supabase, organizationId, input, user!.id),
    onSuccess: (commitment) => {
      void queryClient.invalidateQueries({ queryKey: commitmentKeys.byCampaign(commitment.campaignId) });
      void queryClient.invalidateQueries({ queryKey: commitmentKeys.byContributor(commitment.contributorId) });
      void queryClient.invalidateQueries({ queryKey: campaignKeys.progress(commitment.campaignId) });
      void queryClient.invalidateQueries({ queryKey: contributorKeys.summary(commitment.contributorId) });
    },
  });
}

export function useUpdateCommitmentStatus() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CommitmentStatus }) =>
      api.updateCommitmentStatus(supabase, id, status),
    onSuccess: (commitment) => {
      void queryClient.invalidateQueries({ queryKey: commitmentKeys.byCampaign(commitment.campaignId) });
      void queryClient.invalidateQueries({ queryKey: commitmentKeys.byContributor(commitment.contributorId) });
    },
  });
}
