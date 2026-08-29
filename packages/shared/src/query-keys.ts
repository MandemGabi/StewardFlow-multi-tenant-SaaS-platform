/**
 * Centralized TanStack Query key factories. Every module adds its own
 * namespaced factory here so query invalidation stays consistent as the
 * platform grows (e.g. confirming a contribution invalidates campaign,
 * commitment, and dashboard keys together).
 */

export const authKeys = {
  session: () => ["auth", "session"] as const,
  platformProfile: (userId: string | undefined) => ["auth", "platform-profile", userId] as const,
  organizationMemberships: (userId: string | undefined) =>
    ["auth", "organization-memberships", userId] as const,
};

export const organizationKeys = {
  all: () => ["organizations"] as const,
  lists: () => [...organizationKeys.all(), "list"] as const,
  list: (filters: object) => [...organizationKeys.lists(), filters] as const,
  details: () => [...organizationKeys.all(), "detail"] as const,
  detail: (id: string | undefined) => [...organizationKeys.details(), id] as const,
  settings: (id: string | undefined) => [...organizationKeys.all(), "settings", id] as const,
};

export const platformUserKeys = {
  all: () => ["platform-users"] as const,
  lists: () => [...platformUserKeys.all(), "list"] as const,
};

export const organizationUserKeys = {
  all: (orgId: string | undefined) => ["organization-users", orgId] as const,
  lists: (orgId: string | undefined) => [...organizationUserKeys.all(orgId), "list"] as const,
};

export const auditLogKeys = {
  all: (orgId: string | null | undefined) => ["audit-logs", orgId ?? "platform"] as const,
  list: (orgId: string | null | undefined, filters: object) =>
    [...auditLogKeys.all(orgId), "list", filters] as const,
};

export const contributorTypeKeys = {
  all: (orgId: string | undefined) => ["contributor-types", orgId] as const,
  lists: (orgId: string | undefined) => [...contributorTypeKeys.all(orgId), "list"] as const,
};

export const contributorKeys = {
  all: (orgId: string | undefined) => ["contributors", orgId] as const,
  lists: (orgId: string | undefined) => [...contributorKeys.all(orgId), "list"] as const,
  list: (orgId: string | undefined, filters: object) =>
    [...contributorKeys.lists(orgId), filters] as const,
  details: (orgId: string | undefined) => [...contributorKeys.all(orgId), "detail"] as const,
  detail: (orgId: string | undefined, id: string | undefined) =>
    [...contributorKeys.details(orgId), id] as const,
  summary: (id: string | undefined) => ["contributor-summary", id] as const,
};

export const campaignKeys = {
  all: (orgId: string | undefined) => ["campaigns", orgId] as const,
  lists: (orgId: string | undefined) => [...campaignKeys.all(orgId), "list"] as const,
  list: (orgId: string | undefined, filters: object) =>
    [...campaignKeys.lists(orgId), filters] as const,
  details: (orgId: string | undefined) => [...campaignKeys.all(orgId), "detail"] as const,
  detail: (orgId: string | undefined, id: string | undefined) =>
    [...campaignKeys.details(orgId), id] as const,
  progress: (id: string | undefined) => ["campaign-progress", id] as const,
};

export const commitmentKeys = {
  all: (orgId: string | undefined) => ["commitments", orgId] as const,
  byCampaign: (campaignId: string | undefined) => ["commitments", "by-campaign", campaignId] as const,
  byContributor: (contributorId: string | undefined) =>
    ["commitments", "by-contributor", contributorId] as const,
  progress: (id: string | undefined) => ["commitment-progress", id] as const,
};

export const transactionKeys = {
  all: (orgId: string | undefined) => ["transactions", orgId] as const,
  lists: (orgId: string | undefined) => [...transactionKeys.all(orgId), "list"] as const,
  list: (orgId: string | undefined, filters: object) =>
    [...transactionKeys.lists(orgId), filters] as const,
  pendingApprovals: (orgId: string | undefined) => [...transactionKeys.all(orgId), "pending"] as const,
  byCampaign: (campaignId: string | undefined) => ["transactions", "by-campaign", campaignId] as const,
  byContributor: (contributorId: string | undefined) =>
    ["transactions", "by-contributor", contributorId] as const,
};

export const receiptKeys = {
  all: (orgId: string | undefined) => ["receipts", orgId] as const,
  lists: (orgId: string | undefined) => [...receiptKeys.all(orgId), "list"] as const,
  byTransaction: (transactionId: string | undefined) =>
    ["receipts", "by-transaction", transactionId] as const,
};

export const notificationTemplateKeys = {
  all: (orgId: string | undefined) => ["notification-templates", orgId] as const,
  lists: (orgId: string | undefined) => [...notificationTemplateKeys.all(orgId), "list"] as const,
};

export const notificationQueueKeys = {
  all: (orgId: string | undefined) => ["notification-queue", orgId] as const,
  list: (orgId: string | undefined, filters: object) =>
    [...notificationQueueKeys.all(orgId), "list", filters] as const,
};

export const dashboardKeys = {
  stats: (orgId: string | undefined) => ["dashboard-stats", orgId] as const,
};

export const platformSettingsKeys = {
  all: () => ["platform-settings"] as const,
};
