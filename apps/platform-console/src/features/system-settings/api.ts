import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapPlatformSettingsRow,
  type Json,
  type PlatformSettings,
  type PlatformSettingsInput,
} from "@stewardflow/shared";

export async function fetchPlatformSettings(supabase: TypedSupabaseClient): Promise<PlatformSettings> {
  const { data, error } = await supabase.from("platform_settings").select("*").eq("id", true).single();
  if (error) throw error;
  return mapPlatformSettingsRow(data);
}

export async function updatePlatformSettings(
  supabase: TypedSupabaseClient,
  input: PlatformSettingsInput,
): Promise<PlatformSettings> {
  const { data, error } = await supabase
    .from("platform_settings")
    .update({
      default_contributor_types: input.defaultContributorTypes as unknown as Json,
      default_notification_templates: input.defaultNotificationTemplates as unknown as Json,
    })
    .eq("id", true)
    .select("*")
    .single();
  if (error) throw error;
  return mapPlatformSettingsRow(data);
}
