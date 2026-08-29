import { Link, Navigate } from "react-router-dom";
import { useSession } from "@stewardflow/supabase-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@stewardflow/ui";
import { SignupForm } from "../components/signup-form";

export function SignupPage() {
  const { session, isInitializing } = useSession();

  if (!isInitializing && session) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Set up your organization</CardTitle>
          <CardDescription>
            Create your organization's StewardFlow workspace and your Administrator account in one step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
