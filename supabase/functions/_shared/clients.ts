import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

/**
 * Acts AS the calling user (RLS applies, auth.uid() resolves to them) so
 * every write this function makes on their behalf is correctly attributed
 * in audit_logs. Use this for all table reads/writes.
 */
export function createUserClient(authorizationHeader: string) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authorizationHeader } },
    auth: { persistSession: false },
  });
}

/**
 * Bypasses RLS with the service-role key. Use ONLY for operations that
 * genuinely require elevated privilege — in this module, that's exactly
 * `auth.admin.*` calls to create/invite auth users. Never use this client
 * for ordinary table writes; it would blank out audit_logs.actor_user_id.
 */
export function createAdminClient() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
