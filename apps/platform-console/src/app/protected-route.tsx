import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "@stewardflow/supabase-client";
import { usePlatformProfile } from "@stewardflow/supabase-client";

/**
 * Gate for every Platform Console route. Requires an authenticated
 * session AND an active platform_users row — organization users must
 * never reach platform management features, so a signed-in org user
 * lands on an access-denied screen instead of the console.
 */
export function ProtectedRoute() {
  const { session, isInitializing } = useSession();
  const location = useLocation();
  const platformProfile = usePlatformProfile();

  if (isInitializing || (session && platformProfile.isLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!platformProfile.data || !platformProfile.data.isActive) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-4 text-center">
        <h1 className="text-xl font-semibold">Access restricted</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This account does not have access to the StewardFlow Platform Console. If you believe this is
          an error, contact your FMG Media administrator.
        </p>
      </div>
    );
  }

  return <Outlet />;
}
