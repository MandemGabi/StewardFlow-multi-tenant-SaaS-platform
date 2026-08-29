import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { organizationUserKeys } from "@stewardflow/shared";
import type { InviteOrganizationUserInput, OrganizationRole } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import * as api from "./api";

export function useOrganizationUsers(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: organizationUserKeys.lists(organizationId),
    queryFn: () => api.fetchOrganizationUsers(supabase, organizationId),
  });
}

export function useInviteOrganizationUser(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteOrganizationUserInput) => api.inviteOrganizationUser(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationUserKeys.lists(organizationId) });
    },
  });
}

export function useUpdateOrganizationUserRole(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ organizationUserId, role }: { organizationUserId: string; role: OrganizationRole }) =>
      api.updateOrganizationUserRole(supabase, organizationUserId, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationUserKeys.lists(organizationId) });
    },
  });
}

export function useSetOrganizationUserActive(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ organizationUserId, isActive }: { organizationUserId: string; isActive: boolean }) =>
      api.setOrganizationUserActive(supabase, organizationUserId, isActive),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationUserKeys.lists(organizationId) });
    },
  });
}
