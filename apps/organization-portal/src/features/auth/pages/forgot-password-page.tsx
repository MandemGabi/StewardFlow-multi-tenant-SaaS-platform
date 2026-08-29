import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@stewardflow/ui";
import { ForgotPasswordForm } from "../components/forgot-password-form";

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>
            {submitted
              ? "If that email has an account, a reset link is on its way."
              : "Enter your email and we'll send you a reset link."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <Link to="/login" className="text-sm text-primary underline-offset-4 hover:underline">
              Back to sign in
            </Link>
          ) : (
            <ForgotPasswordForm onSubmitted={() => setSubmitted(true)} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
