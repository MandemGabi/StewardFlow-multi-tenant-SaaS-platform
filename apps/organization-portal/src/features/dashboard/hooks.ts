import { useQuery } from "@tanstack/react-query";
import { dashboardKeys } from "@stewardflow/shared";
import { useSupabase } from "@stewardflow/supabase-client";
import { fetchDashboardStats, fetchTopCampaignsProgress } from "./api";

export function useDashboardStats(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: dashboardKeys.stats(organizationId),
    queryFn: () => fetchDashboardStats(supabase, organizationId),
  });
}

export function useTopCampaignsProgress(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: [...dashboardKeys.stats(organizationId), "top-campaigns"],
    queryFn: () => fetchTopCampaignsProgress(supabase, organizationId),
  });
}
