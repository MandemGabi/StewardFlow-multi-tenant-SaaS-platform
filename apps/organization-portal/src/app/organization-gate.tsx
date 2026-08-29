import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { ACCESSIBLE_ORGANIZATION_STATUSES, ORGANIZATION_STATUS_LABELS } from "@stewardflow/shared";
import { useSignOut } from "@stewardflow/supabase-client";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@stewardflow/ui";
import { useOrganizationContext } from "./organization-context";
import { OrganizationProvider } from "./organization-provider";
import { useApplyBranding } from "../features/branding/use-apply-branding";

function CenteredCard({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  const signOut = useSignOut();
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {children}
          <Button variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function OrganizationGateContent() {
  const { memberships, current, selectOrganization } = useOrganizationContext();
  const otherMemberships = current
    ? memberships.filter((m) => m.organization.id !== current.organization.id)
    : [];

  useApplyBranding(current?.organization.branding);

  if (memberships.length === 0) {
    return (
      <CenteredCard
        title="No organization access"
        description="Your account isn't linked to a StewardFlow organization yet. Ask your organization's Administrator to invite you, or contact FMG Media support."
      />
    );
  }

  if (!current) {
    return (
      <CenteredCard title="Choose an organization" description="Your account belongs to more than one organization.">
        <div className="flex flex-col gap-2">
          {memberships.map((m) => (
            <Button
              key={m.organization.id}
              variant="outline"
              className="justify-start"
              onClick={() => selectOrganization(m.organization.id)}
            >
              {m.organization.name}
            </Button>
          ))}
        </div>
      </CenteredCard>
    );
  }

  if (!ACCESSIBLE_ORGANIZATION_STATUSES.includes(current.organization.status)) {
    return (
      <CenteredCard
        title={`${current.organization.name} is ${ORGANIZATION_STATUS_LABELS[current.organization.status].toLowerCase()}`}
        description="This organization's access has been paused. Contact FMG Media support to resolve billing or account issues."
      >
        {otherMemberships.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Or switch to another organization:</p>
            {otherMemberships.map((m) => (
              <Button
                key={m.organization.id}
                variant="outline"
                className="justify-start"
                onClick={() => selectOrganization(m.organization.id)}
              >
                {m.organization.name}
              </Button>
            ))}
          </div>
        ) : null}
      </CenteredCard>
    );
  }

  return <Outlet />;
}

export function OrganizationGate() {
  return (
    <OrganizationProvider>
      <OrganizationGateContent />
    </OrganizationProvider>
  );
}
