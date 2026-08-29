import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { campaignKeys } from "@stewardflow/shared";
import type { CampaignInput } from "@stewardflow/shared";
import { useSupabase, useUser } from "@stewardflow/supabase-client";
import * as api from "./api";

export function useCampaigns(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: campaignKeys.lists(organizationId),
    queryFn: () => api.fetchCampaigns(supabase, organizationId),
  });
}

export function useCampaign(organizationId: string, id: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: campaignKeys.detail(organizationId, id),
    queryFn: () => api.fetchCampaign(supabase, id!),
    enabled: Boolean(id),
  });
}

export function useCampaignProgress(id: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: campaignKeys.progress(id),
    queryFn: () => api.fetchCampaignProgress(supabase, id!),
    enabled: Boolean(id),
  });
}

export function useCreateCampaign(organizationId: string) {
  const supabase = useSupabase();
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CampaignInput) => api.createCampaign(supabase, organizationId, input, user!.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: campaignKeys.lists(organizationId) });
    },
  });
}

export function useUpdateCampaign(organizationId: string, id: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CampaignInput) => api.updateCampaign(supabase, id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: campaignKeys.lists(organizationId) });
      void queryClient.invalidateQueries({ queryKey: campaignKeys.detail(organizationId, id) });
    },
  });
}
