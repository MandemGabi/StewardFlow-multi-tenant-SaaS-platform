import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@stewardflow/supabase-client";
import * as api from "./api";

export function useCampaignSummaryReport(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["reports", "campaign-summary", organizationId],
    queryFn: () => api.fetchCampaignSummaryReport(supabase, organizationId),
  });
}

export function useOutstandingCommitmentsReport(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["reports", "outstanding-commitments", organizationId],
    queryFn: () => api.fetchOutstandingCommitmentsReport(supabase, organizationId),
  });
}

export function useCollectionsReport(organizationId: string, groupBy: "day" | "month") {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["reports", "collections", organizationId, groupBy],
    queryFn: () => api.fetchCollectionsReport(supabase, organizationId, groupBy),
  });
}

export function usePaymentMethodsReport(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["reports", "payment-methods", organizationId],
    queryFn: () => api.fetchPaymentMethodsReport(supabase, organizationId),
  });
}

export function useContributionStatementsReport(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["reports", "contribution-statements", organizationId],
    queryFn: () => api.fetchContributionStatementsReport(supabase, organizationId),
  });
}

export function useContributorStatementsReport(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: ["reports", "contributor-statements", organizationId],
    queryFn: () => api.fetchContributorStatementsReport(supabase, organizationId),
  });
}
