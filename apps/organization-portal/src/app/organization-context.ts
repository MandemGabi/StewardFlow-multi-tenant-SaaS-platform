import { createContext, useContext } from "react";
import type { OrganizationMembership } from "@stewardflow/supabase-client";

export interface OrganizationContextValue {
  memberships: OrganizationMembership[];
  current: OrganizationMembership | null;
  selectOrganization: (organizationId: string) => void;
}

export const OrganizationContext = createContext<OrganizationContextValue | null>(null);

export function useOrganizationContext(): OrganizationContextValue {
  const ctx = useContext(OrganizationContext);
  if (!ctx) {
    throw new Error("useOrganizationContext must be used within an <OrganizationProvider>");
  }
  return ctx;
}

/** Convenience hook for feature code that only needs the active organization. */
export function useCurrentOrganization() {
  const { current } = useOrganizationContext();
  if (!current) {
    throw new Error("useCurrentOrganization called before an organization was resolved");
  }
  return current;
}
