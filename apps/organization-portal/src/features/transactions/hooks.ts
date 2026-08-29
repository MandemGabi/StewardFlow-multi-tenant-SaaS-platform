import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { campaignKeys, commitmentKeys, contributorKeys, receiptKeys, transactionKeys } from "@stewardflow/shared";
import type { CreateAdjustmentInput, RecordTransactionInput } from "@stewardflow/shared";
import { useSupabase, useUser } from "@stewardflow/supabase-client";
import * as api from "./api";
import type { TransactionFilters } from "./api";

function invalidateFinancials(
  queryClient: ReturnType<typeof useQueryClient>,
  organizationId: string,
  extra?: { campaignId?: string | null; commitmentId?: string | null; contributorId?: string | null },
) {
  void queryClient.invalidateQueries({ queryKey: transactionKeys.all(organizationId) });
  void queryClient.invalidateQueries({ queryKey: receiptKeys.all(organizationId) });
  if (extra?.campaignId) {
    void queryClient.invalidateQueries({ queryKey: campaignKeys.progress(extra.campaignId) });
  }
  if (extra?.commitmentId) {
    void queryClient.invalidateQueries({ queryKey: commitmentKeys.progress(extra.commitmentId) });
  }
  if (extra?.contributorId) {
    void queryClient.invalidateQueries({ queryKey: contributorKeys.summary(extra.contributorId) });
  }
}

export function useTransactions(organizationId: string, filters: TransactionFilters = {}) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: transactionKeys.list(organizationId, filters),
    queryFn: () => api.fetchTransactions(supabase, organizationId, filters),
  });
}

export function usePendingApprovals(organizationId: string) {
  const supabase = useSupabase();
  return useQuery({
    queryKey: transactionKeys.pendingApprovals(organizationId),
    queryFn: () => api.fetchPendingApprovals(supabase, organizationId),
  });
}

export function useRecordTransaction(organizationId: string) {
  const supabase = useSupabase();
  const user = useUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecordTransactionInput) =>
      api.recordTransaction(supabase, organizationId, input, user!.id),
    onSuccess: (transaction) => {
      invalidateFinancials(queryClient, organizationId, transaction);
    },
  });
}

export function useConfirmTransaction(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transactionId: string) => api.confirmTransaction(supabase, transactionId),
    onSuccess: () => {
      invalidateFinancials(queryClient, organizationId);
    },
  });
}

export function useRejectTransaction(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ transactionId, rejectionReason }: { transactionId: string; rejectionReason: string }) =>
      api.rejectTransaction(supabase, transactionId, rejectionReason),
    onSuccess: () => {
      invalidateFinancials(queryClient, organizationId);
    },
  });
}

export function useCreateAdjustment(organizationId: string) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAdjustmentInput) => api.createAdjustment(supabase, input),
    onSuccess: () => {
      invalidateFinancials(queryClient, organizationId);
    },
  });
}
