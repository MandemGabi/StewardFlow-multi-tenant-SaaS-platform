import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "@stewardflow/supabase-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@stewardflow/ui";
import { LoginForm } from "../components/login-form";

export function LoginPage() {
  const { session, isInitializing } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isInitializing && session) {
    const from = (location.state as { from?: Location } | null)?.from;
    return <Navigate to={from?.pathname ?? "/"} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>StewardFlow Console</CardTitle>
          <CardDescription>Sign in with your FMG Media platform account.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm onSuccess={() => navigate("/", { replace: true })} />
          <Link
            to="/forgot-password"
            className="mt-4 block text-center text-sm text-primary underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
