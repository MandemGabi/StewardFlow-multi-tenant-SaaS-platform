import { useQuery } from "@tanstack/react-query";
import { platformUserKeys } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import { fetchPlatformUsers } from "./api";

export function usePlatformUsers() {
  const supabase = useSupabase();
  return useQuery({
    queryKey: platformUserKeys.lists(),
    queryFn: () => fetchPlatformUsers(supabase),
  });
}
