import { invokeFunction, type TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapNotificationQueueRow,
  mapNotificationTemplateRow,
  type BroadcastInput,
  type NotificationQueueItem,
  type NotificationStatus,
  type NotificationTemplate,
  type NotificationTemplateInput,
} from "@stewardflow/shared";

export async function fetchNotificationTemplates(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<NotificationTemplate[]> {
  const { data, error } = await supabase
    .from("notification_templates")
    .select("*")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapNotificationTemplateRow);
}

export async function createNotificationTemplate(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: NotificationTemplateInput,
): Promise<NotificationTemplate> {
  const { data, error } = await supabase
    .from("notification_templates")
    .insert({
      organization_id: organizationId,
      channel: input.channel,
      event_type: input.eventType || null,
      name: input.name,
      body: input.body,
      is_active: input.isActive,
    })
    .select("*")
    .single();
  if (error) throw error;
  return mapNotificationTemplateRow(data);
}

export async function updateNotificationTemplate(
  supabase: TypedSupabaseClient,
  id: string,
  input: NotificationTemplateInput,
): Promise<NotificationTemplate> {
  const { data, error } = await supabase
    .from("notification_templates")
    .update({
      channel: input.channel,
      event_type: input.eventType || null,
      name: input.name,
      body: input.body,
      is_active: input.isActive,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapNotificationTemplateRow(data);
}

export async function deleteNotificationTemplate(supabase: TypedSupabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from("notification_templates").delete().eq("id", id);
  if (error) throw error;
}

export interface NotificationQueueFilters {
  status?: NotificationStatus;
}

export async function fetchNotificationQueue(
  supabase: TypedSupabaseClient,
  organizationId: string,
  filters: NotificationQueueFilters = {},
): Promise<NotificationQueueItem[]> {
  let query = supabase.from("notification_queue").select("*").eq("organization_id", organizationId);
  if (filters.status) query = query.eq("status", filters.status);

  const { data, error } = await query.order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  return (data ?? []).map(mapNotificationQueueRow);
}

export async function sendBroadcast(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: BroadcastInput,
): Promise<{ queued: number; skipped: number }> {
  return invokeFunction(supabase, "send-broadcast", { organizationId, ...input });
}
