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
          <CardTitle>StewardFlow</CardTitle>
          <CardDescription>Sign in to your organization's stewardship workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm onSuccess={() => navigate("/", { replace: true })} />
          <div className="mt-4 flex flex-col items-center gap-2 text-sm">
            <Link to="/forgot-password" className="text-primary underline-offset-4 hover:underline">
              Forgot password?
            </Link>
            <p className="text-muted-foreground">
              New here?{" "}
              <Link to="/signup" className="text-primary underline-offset-4 hover:underline">
                Sign up your organization
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
