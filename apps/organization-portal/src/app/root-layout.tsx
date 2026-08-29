import { Outlet } from "react-router-dom";
import {
  ChevronsUpDown,
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Receipt,
  Settings,
  Wallet,
  Users,
  UsersRound,
} from "lucide-react";
import { useSignOut, useUser } from "@stewardflow/supabase-client";
import {
  canManageNotificationTemplates,
  canManageOrganizationSettings,
  canManageOrganizationUsers,
  canRecordPendingTransactions,
  canViewAuditLogs,
  ORGANIZATION_ROLE_LABELS,
} from "@stewardflow/shared";
import {
  AppShell,
  Avatar,
  AvatarFallback,
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  type AppShellNavSection,
} from "@stewardflow/ui";
import { useOrganizationContext, useCurrentOrganization } from "./organization-context";

function initialsOf(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function RootLayout() {
  const user = useUser();
  const signOut = useSignOut();
  const { memberships, selectOrganization } = useOrganizationContext();
  const { organization, membership } = useCurrentOrganization();

  const navSections: AppShellNavSection[] = [
    {
      items: [
        { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, matchExact: true },
        { label: "Contributors", to: "/contributors", icon: UsersRound },
        { label: "Campaigns", to: "/campaigns", icon: Megaphone },
        { label: "Transactions", to: "/transactions", icon: Wallet },
        { label: "Receipts", to: "/receipts", icon: Receipt },
        { label: "Reports", to: "/reports", icon: BarChart3 },
        ...(canRecordPendingTransactions(membership.role)
          ? [{ label: "Pending Approvals", to: "/transactions/pending-approvals", icon: ClipboardCheck }]
          : []),
      ],
    },
  ];

  if (canManageNotificationTemplates(membership.role)) {
    navSections.push({
      label: "Communications",
      items: [
        { label: "Templates", to: "/communications/templates", icon: MessageSquare },
        { label: "Message Queue", to: "/communications/queue", icon: ClipboardCheck },
      ],
    });
  }

  if (
    canManageOrganizationSettings(membership.role) ||
    canManageOrganizationUsers(membership.role) ||
    canViewAuditLogs(membership.role)
  ) {
    navSections.push({
      label: "Settings",
      items: [
        ...(canManageOrganizationSettings(membership.role)
          ? [{ label: "Organization", to: "/settings/organization", icon: Settings }]
          : []),
        ...(canManageOrganizationUsers(membership.role)
          ? [{ label: "Users", to: "/settings/users", icon: Users }]
          : []),
        ...(canViewAuditLogs(membership.role)
          ? [{ label: "Audit Logs", to: "/administration/audit-logs", icon: ClipboardCheck }]
          : []),
      ],
    });
  }

  return (
    <AppShell
      brandName={organization.name}
      brandLogoUrl={organization.branding.logoUrl}
      navSections={navSections}
      headerActions={
        <div className="flex items-center gap-2">
          {memberships.length > 1 ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent">
                <span className="max-w-40 truncate">{organization.name}</span>
                <ChevronsUpDown className="size-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Switch organization</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {memberships.map((m) => (
                  <DropdownMenuItem key={m.organization.id} onClick={() => selectOrganization(m.organization.id)}>
                    {m.organization.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent">
              <Avatar className="size-7">
                <AvatarFallback>{initialsOf(membership.firstName, membership.lastName)}</AvatarFallback>
              </Avatar>
              <span className="hidden text-left sm:block">
                <span className="block font-medium leading-tight">
                  {membership.firstName} {membership.lastName}
                </span>
                <Badge variant="secondary" className="mt-0.5">
                  {ORGANIZATION_ROLE_LABELS[membership.role]}
                </Badge>
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => void signOut()}>
                <LogOut />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      }
    >
      <Outlet />
    </AppShell>
  );
}
