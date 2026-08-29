import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationQueueKeys, notificationTemplateKeys } from "@stewardflow/shared";
import type { BroadcastInput, NotificationTemplateInput } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import * as api from "./api";
import type { NotificationQueueFilters } from "./api";

export function useNotificationTemplates(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: notificationTemplateKeys.lists(organizationId),
    queryFn: () => api.fetchNotificationTemplates(supabase, organizationId),
  });
}

export function useCreateNotificationTemplate(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NotificationTemplateInput) =>
      api.createNotificationTemplate(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationTemplateKeys.lists(organizationId) });
    },
  });
}

export function useUpdateNotificationTemplate(organizationId: string, id: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NotificationTemplateInput) => api.updateNotificationTemplate(supabase, id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationTemplateKeys.lists(organizationId) });
    },
  });
}

export function useDeleteNotificationTemplate(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteNotificationTemplate(supabase, id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationTemplateKeys.lists(organizationId) });
    },
  });
}

export function useNotificationQueue(organizationId: string, filters: NotificationQueueFilters = {}) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: notificationQueueKeys.list(organizationId, filters),
    queryFn: () => api.fetchNotificationQueue(supabase, organizationId, filters),
  });
}

export function useSendBroadcast(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BroadcastInput) => api.sendBroadcast(supabase, organizationId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationQueueKeys.all(organizationId) });
    },
  });
}
