import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { contributorKeys, contributorTypeKeys } from "@stewardflow/shared";
import type { ContributorInput, CreateContributorTypeInput } from "@stewardflow/shared";
import { useSupabase, useUser } from "@stewardflow/supabase-client";
import * as api from "./api";
import type { ContributorFilters } from "./api";

export function useContributorTypes(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: contributorTypeKeys.lists(organizationId),
    queryFn: () => api.fetchContributorTypes(supabase, organizationId),
  });
}

export function useCreateContributorType(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateContributorTypeInput) =>
      api.createContributorType(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: contributorTypeKeys.lists(organizationId) });
    },
  });
}

export function useContributors(organizationId: string, filters: ContributorFilters = {}) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: contributorKeys.list(organizationId, filters),
    queryFn: () => api.fetchContributors(supabase, organizationId, filters),
  });
}

export function useContributor(organizationId: string, id: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: contributorKeys.detail(organizationId, id),
    queryFn: () => api.fetchContributor(supabase, id!),
    enabled: Boolean(id),
  });
}

export function useContributorSummary(id: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: contributorKeys.summary(id),
    queryFn: () => api.fetchContributorSummary(supabase, id!),
    enabled: Boolean(id),
  });
}

export function useCreateContributor(organizationId: string) {
  const supabase = useSupabase();
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ContributorInput) => api.createContributor(supabase, organizationId, input, user!.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: contributorKeys.lists(organizationId) });
    },
  });
}

export function useUpdateContributor(organizationId: string, id: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ContributorInput) => api.updateContributor(supabase, id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: contributorKeys.lists(organizationId) });
      void queryClient.invalidateQueries({ queryKey: contributorKeys.detail(organizationId, id) });
    },
  });
}

export function useSetContributorActive(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.setContributorActive(supabase, id, isActive),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: contributorKeys.lists(organizationId) });
      void queryClient.invalidateQueries({ queryKey: contributorKeys.detail(organizationId, variables.id) });
    },
  });
}
