import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SupabaseProvider } from "@stewardflow/supabase-client";
import { Toaster } from "@stewardflow/ui";

import { supabase } from "./lib/supabase";
import { queryClient } from "./lib/query-client";
import { ProtectedRoute } from "./app/protected-route";
import { RootLayout } from "./app/root-layout";
import { LoginPage } from "./features/auth/pages/login-page";
import { ForgotPasswordPage } from "./features/auth/pages/forgot-password-page";
import { SetPasswordPage } from "./features/auth/pages/set-password-page";
import { OrganizationsListPage } from "./features/organizations/pages/organizations-list-page";
import { OrganizationDetailPage } from "./features/organizations/pages/organization-detail-page";
import { PlatformUsersPage } from "./features/platform-users/pages/platform-users-page";
import { SystemSettingsPage } from "./features/system-settings/pages/system-settings-page";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SupabaseProvider client={supabase}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/set-password" element={<SetPasswordPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<RootLayout />}>
                <Route path="/" element={<Navigate to="/organizations" replace />} />
                <Route path="/organizations" element={<OrganizationsListPage />} />
                <Route path="/organizations/:organizationId" element={<OrganizationDetailPage />} />
                <Route path="/platform-users" element={<PlatformUsersPage />} />
                <Route path="/system-settings" element={<SystemSettingsPage />} />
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
