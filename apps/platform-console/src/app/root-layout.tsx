import { Outlet } from "react-router-dom";
import { Building2, LogOut, Settings, Users } from "lucide-react";
import { usePlatformProfile, useSignOut, useUser } from "@stewardflow/supabase-client";
import { PLATFORM_ROLE_LABELS } from "@stewardflow/shared";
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

function initialsOf(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function RootLayout() {
  const user = useUser();
  const platformProfile = usePlatformProfile();
  const signOut = useSignOut();

  const profile = platformProfile.data;

  const navSections: AppShellNavSection[] = [
    {
      items: [
        { label: "Organizations", to: "/organizations", icon: Building2 },
        { label: "Platform Users", to: "/platform-users", icon: Users },
        ...(profile?.role === "platform_owner"
          ? [{ label: "System Settings", to: "/system-settings", icon: Settings }]
          : []),
      ],
    },
  ];

  return (
    <AppShell
      brandName="StewardFlow Console"
      navSections={navSections}
      headerActions={
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent">
            <Avatar className="size-7">
              <AvatarFallback>
                {profile ? initialsOf(profile.firstName, profile.lastName) : "?"}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-left sm:block">
              <span className="block font-medium leading-tight">
                {profile ? `${profile.firstName} ${profile.lastName}` : user?.email}
              </span>
              {profile ? (
                <Badge variant="secondary" className="mt-0.5">
                  {PLATFORM_ROLE_LABELS[profile.role]}
                </Badge>
              ) : null}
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
      }
    >
      <Outlet />
    </AppShell>
  );
}
