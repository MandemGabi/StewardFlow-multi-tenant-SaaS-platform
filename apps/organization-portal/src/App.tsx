import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SupabaseProvider } from "@stewardflow/supabase-client";
import { Toaster } from "@stewardflow/ui";

import { supabase } from "./lib/supabase";
import { queryClient } from "./lib/query-client";
import { ProtectedRoute } from "./app/protected-route";
import { OrganizationGate } from "./app/organization-gate";
import { RootLayout } from "./app/root-layout";
import { LoginPage } from "./features/auth/pages/login-page";
import { ForgotPasswordPage } from "./features/auth/pages/forgot-password-page";
import { SetPasswordPage } from "./features/auth/pages/set-password-page";
import { SignupPage } from "./features/organization-signup/pages/signup-page";
import { DashboardPage } from "./features/dashboard/pages/dashboard-page";
import { OrganizationSettingsPage } from "./features/organization-settings/pages/organization-settings-page";
import { OrganizationUsersPage } from "./features/organization-users/pages/organization-users-page";
import { ContributorsListPage } from "./features/contributors/pages/contributors-list-page";
import { ContributorDetailPage } from "./features/contributors/pages/contributor-detail-page";
import { CampaignsListPage } from "./features/campaigns/pages/campaigns-list-page";
import { CampaignDetailPage } from "./features/campaigns/pages/campaign-detail-page";
import { TransactionsListPage } from "./features/transactions/pages/transactions-list-page";
import { PendingApprovalsPage } from "./features/transactions/pages/pending-approvals-page";
import { ReceiptsListPage } from "./features/receipts/pages/receipts-list-page";
import { ReceiptDetailPage } from "./features/receipts/pages/receipt-detail-page";
import { NotificationTemplatesPage } from "./features/communications/pages/notification-templates-page";
import { NotificationQueuePage } from "./features/communications/pages/notification-queue-page";
import { ReportsPage } from "./features/reports/pages/reports-page";
import { AuditLogsPage } from "./features/administration/pages/audit-logs-page";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SupabaseProvider client={supabase}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/set-password" element={<SetPasswordPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<OrganizationGate />}>
                <Route element={<RootLayout />}>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/contributors" element={<ContributorsListPage />} />
                  <Route path="/contributors/:contributorId" element={<ContributorDetailPage />} />
                  <Route path="/campaigns" element={<CampaignsListPage />} />
                  <Route path="/campaigns/:campaignId" element={<CampaignDetailPage />} />
                  <Route path="/transactions" element={<TransactionsListPage />} />
                  <Route path="/transactions/pending-approvals" element={<PendingApprovalsPage />} />
                  <Route path="/receipts" element={<ReceiptsListPage />} />
                  <Route path="/receipts/:receiptId" element={<ReceiptDetailPage />} />
                  <Route path="/communications/templates" element={<NotificationTemplatesPage />} />
                  <Route path="/communications/queue" element={<NotificationQueuePage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/administration/audit-logs" element={<AuditLogsPage />} />
                  <Route path="/settings/organization" element={<OrganizationSettingsPage />} />
                  <Route path="/settings/users" element={<OrganizationUsersPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </SupabaseProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
