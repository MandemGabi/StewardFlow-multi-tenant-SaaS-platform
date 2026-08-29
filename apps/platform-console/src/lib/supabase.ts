import { createSupabaseBrowserClient } from "@stewardflow/supabase-client";

export const supabase = createSupabaseBrowserClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);
