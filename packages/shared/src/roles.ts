/**
 * Role and permission model for StewardFlow.
 *
 * V1 uses fixed role enums (mirrored exactly by the `platform_role` and
 * `organization_role` Postgres enums in supabase/migrations) rather than a
 * dynamic permissions table. Every permission check in the frontend goes
 * through the capability helpers below so that a future move to per-org
 * custom roles only requires changing this file, not every call site.
 */

export const PLATFORM_ROLES = ["platform_owner", "platform_admin", "platform_support"] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const ORGANIZATION_ROLES = [
  "administrator",
  "finance_officer",
  "data_entry_clerk",
  "viewer",
] as const;
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export const ORGANIZATION_STATUSES = ["trial", "active", "suspended", "cancelled"] as const;
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number];

export const PLATFORM_ROLE_LABELS: Record<PlatformRole, string> = {
  platform_owner: "Platform Owner",
  platform_admin: "Platform Administrator",
  platform_support: "Platform Support",
};

export const ORGANIZATION_ROLE_LABELS: Record<OrganizationRole, string> = {
  administrator: "Administrator",
  finance_officer: "Finance Officer",
  data_entry_clerk: "Data Entry Clerk",
  viewer: "Viewer",
};

export const ORGANIZATION_STATUS_LABELS: Record<OrganizationStatus, string> = {
  trial: "Trial",
  active: "Active",
  suspended: "Suspended",
  cancelled: "Cancelled",
};

/** Statuses that permit an organization's users to sign in to the portal. */
export const ACCESSIBLE_ORGANIZATION_STATUSES: readonly OrganizationStatus[] = [
  "trial",
  "active",
];

// ---------------------------------------------------------------------------
// Platform Console capability matrix
// ---------------------------------------------------------------------------

export function isPlatformOwnerOrAdmin(role: PlatformRole): boolean {
  return role === "platform_owner" || role === "platform_admin";
}

/** Only the Platform Owner can manage other platform team members. */
export function canManagePlatformUsers(role: PlatformRole): boolean {
  return role === "platform_owner";
}

/** Owner and Administrator can create/edit organizations; Support is read-only. */
export function canManageOrganizations(role: PlatformRole): boolean {
  return isPlatformOwnerOrAdmin(role);
}

export function canChangeOrganizationStatus(role: PlatformRole): boolean {
  return isPlatformOwnerOrAdmin(role);
}

/** Permanently destroys an organization and all its data — Platform Owner only. */
export function canDeleteOrganizations(role: PlatformRole): boolean {
  return role === "platform_owner";
}

// ---------------------------------------------------------------------------
// Organization Portal capability matrix
// ---------------------------------------------------------------------------

export function canManageOrganizationSettings(role: OrganizationRole): boolean {
  return role === "administrator";
}

export function canManageOrganizationUsers(role: OrganizationRole): boolean {
  return role === "administrator";
}

export function canRecordConfirmedTransactions(role: OrganizationRole): boolean {
  return role === "administrator" || role === "finance_officer";
}

export function canRecordPendingTransactions(role: OrganizationRole): boolean {
  return (
    role === "administrator" || role === "finance_officer" || role === "data_entry_clerk"
  );
}

export function canApproveTransactions(role: OrganizationRole): boolean {
  return role === "administrator" || role === "finance_officer";
}

export function canViewAuditLogs(role: OrganizationRole): boolean {
  return role === "administrator";
}

/** Every organization role can read dashboards, reports, and lists. */
export function canViewOrganizationData(_role: OrganizationRole): boolean {
  return true;
}

export function canManageContributors(role: OrganizationRole): boolean {
  return role === "administrator" || role === "finance_officer" || role === "data_entry_clerk";
}

export function canManageCampaigns(role: OrganizationRole): boolean {
  return role === "administrator" || role === "finance_officer";
}

export function canManageCommitments(role: OrganizationRole): boolean {
  return role === "administrator" || role === "finance_officer" || role === "data_entry_clerk";
}

/** Confirming/rejecting a pending commitment-adjacent record is the same gate as approving transactions. */
export function canManageCommitmentStatus(role: OrganizationRole): boolean {
  return role === "administrator" || role === "finance_officer";
}

export function canManageContributorTypes(role: OrganizationRole): boolean {
  return role === "administrator";
}

export function canManageNotificationTemplates(role: OrganizationRole): boolean {
  return role === "administrator";
}

export function canSendBroadcasts(role: OrganizationRole): boolean {
  return role === "administrator";
}

export function canExportReports(_role: OrganizationRole): boolean {
  return true;
}
