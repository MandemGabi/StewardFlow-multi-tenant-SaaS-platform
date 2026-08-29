import { useMemo, useState, type ReactNode } from "react";
import { useOrganizationMemberships, type OrganizationMembership } from "@stewardflow/supabase-client";
import { OrganizationContext, type OrganizationContextValue } from "./organization-context";

const STORAGE_KEY = "stewardflow.selectedOrganizationId";
const EMPTY_MEMBERSHIPS: OrganizationMembership[] = [];

/**
 * Resolves which organization is "current" for a user who may belong to
 * more than one. Renders nothing itself — OrganizationGate decides what
 * to show (switcher, suspended screen, app shell) based on this state.
 */
export function OrganizationProvider({ children }: { children: ReactNode }) {
  const membershipsQuery = useOrganizationMemberships();
  const memberships = membershipsQuery.data ?? EMPTY_MEMBERSHIPS;

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(STORAGE_KEY);
  });

  const current = useMemo(() => {
    if (memberships.length === 0) return null;
    const bySelection = selectedId ? memberships.find((m) => m.organization.id === selectedId) : undefined;
    if (bySelection) return bySelection;
    if (memberships.length === 1) return memberships[0]!;
    return null;
  }, [memberships, selectedId]);

  function selectOrganization(organizationId: string) {
    window.localStorage.setItem(STORAGE_KEY, organizationId);
    setSelectedId(organizationId);
  }

  const value: OrganizationContextValue = { memberships, current, selectOrganization };

  return <OrganizationContext.Provider value={value}>{children}</OrganizationContext.Provider>;
}
