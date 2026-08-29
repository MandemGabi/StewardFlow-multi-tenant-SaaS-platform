import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSession } from "@stewardflow/supabase-client";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@stewardflow/ui";
import { SetPasswordForm } from "../components/set-password-form";

/**
 * Reached from an invite or password-reset email. Supabase's client has
 * detectSessionInUrl enabled, so it silently exchanges the link's token
 * for a session before this renders — but that exchange is async, so we
 * give it a brief grace period after the provider's own initial load
 * before concluding the link is invalid, rather than flashing an error.
 */
export function SetPasswordPage() {
  const { session, isInitializing } = useSession();
  const navigate = useNavigate();
  const [graceElapsed, setGraceElapsed] = useState(false);

  useEffect(() => {
    if (isInitializing || session) return;
    const timer = setTimeout(() => setGraceElapsed(true), 1500);
    return () => clearTimeout(timer);
  }, [isInitializing, session]);

  const stillChecking = isInitializing || (!session && !graceElapsed);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-sm">
        {stillChecking ? (
          <CardContent className="py-10 text-center text-sm text-muted-foreground">Checking your link…</CardContent>
        ) : session ? (
          <>
            <CardHeader>
              <CardTitle>Set your password</CardTitle>
              <CardDescription>Choose a password for your StewardFlow account.</CardDescription>
            </CardHeader>
            <CardContent>
              <SetPasswordForm onSuccess={() => navigate("/", { replace: true })} />
            </CardContent>
          </>
        ) : (
          <>
            <CardHeader>
              <CardTitle>Link invalid or expired</CardTitle>
              <CardDescription>
                This invite or reset link no longer works. Ask your organization's Administrator to resend your
                invite.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>
                Back to sign in
              </Button>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
