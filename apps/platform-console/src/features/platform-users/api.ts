import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import { mapPlatformUserRow, type PlatformUser } from "@stewardflow/shared";

export async function fetchPlatformUsers(supabase: TypedSupabaseClient): Promise<PlatformUser[]> {
  const { data, error } = await supabase.from("platform_users").select("*").order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapPlatformUserRow);
}
