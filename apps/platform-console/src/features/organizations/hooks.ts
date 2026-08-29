import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { organizationKeys, organizationUserKeys } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import * as api from "./api";
import type {
  CreateOrganizationInput,
  UpdateOrganizationInput,
  UpdateOrganizationStatusInput,
} from "@stewardflow/shared";

export function useOrganizations() {
  const supabase = useSupabase();
  return useQuery({
    queryKey: organizationKeys.lists(),
    queryFn: () => api.fetchOrganizations(supabase),
  });
}

export function useOrganization(organizationId: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: organizationKeys.detail(organizationId),
    queryFn: () => api.fetchOrganization(supabase, organizationId!),
    enabled: Boolean(organizationId),
  });
}

export function useOrganizationUsers(organizationId: string | undefined) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: organizationUserKeys.lists(organizationId),
    queryFn: () => api.fetchOrganizationUsers(supabase, organizationId!),
    enabled: Boolean(organizationId),
  });
}

export function useCreateOrganization() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrganizationInput) => api.createOrganization(supabase, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
    },
  });
}

export function useUpdateOrganization(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateOrganizationInput) => api.updateOrganization(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.detail(organizationId) });
      void queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
    },
  });
}

export function useDeleteOrganization(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (confirmSlug: string) => api.deleteOrganization(supabase, organizationId, confirmSlug),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
    },
  });
}

export function useUpdateOrganizationStatus(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateOrganizationStatusInput) =>
      api.updateOrganizationStatus(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.detail(organizationId) });
      void queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
    },
  });
}
