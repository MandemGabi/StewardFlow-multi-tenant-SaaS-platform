import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "@stewardflow/supabase-client";

/** Requires an authenticated session. Organization-membership checks happen in OrganizationGate. */
export function ProtectedRoute() {
  const { session, isInitializing } = useSession();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
