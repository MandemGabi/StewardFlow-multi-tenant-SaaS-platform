import { useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "../auth-context";

export function useSignOut() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return async () => {
    await supabase.auth.signOut();
    queryClient.clear();
  };
}
