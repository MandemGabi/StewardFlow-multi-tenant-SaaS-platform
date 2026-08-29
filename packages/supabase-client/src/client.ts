import { createClient, FunctionsHttpError, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@stewardflow/shared";

export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Browser client factory. Each app calls this once with its own env vars
 * (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) and provides the resulting
 * singleton to <SupabaseProvider>. Never pass a service-role key here —
 * that key must only ever be used inside Edge Functions.
 */
export function createSupabaseBrowserClient(url: string, anonKey: string): TypedSupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "Supabase URL and anon key are required. Check VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in your .env file.",
    );
  }

  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

/**
 * Calls an Edge Function and throws with its actual error message on
 * failure. supabase-js's own FunctionsHttpError.message is hardcoded to
 * "Edge Function returned a non-2xx status code" regardless of what the
 * function returned — the real message (from the function's
 * `{ error: "..." }` JSON body) only lives on `error.context`, a raw
 * Response that has to be read separately. Every Edge Function call should
 * go through this instead of calling `supabase.functions.invoke` directly.
 */
export async function invokeFunction<T>(
  supabase: TypedSupabaseClient,
  name: string,
  body: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, { body });
  if (error) {
    let message = error.message as string;
    if (error instanceof FunctionsHttpError) {
      try {
        const parsed = await error.context.json();
        if (typeof parsed?.error === "string") message = parsed.error;
      } catch {
        // Response body wasn't JSON — fall back to the generic message.
      }
    }
    throw new Error(message);
  }
  return data as T;
}
