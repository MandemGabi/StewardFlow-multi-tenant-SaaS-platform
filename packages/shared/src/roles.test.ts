import { describe, expect, it } from "vitest";
import {
  ACCESSIBLE_ORGANIZATION_STATUSES,
  canApproveTransactions,
  canManageOrganizationSettings,
  canManageOrganizationUsers,
  canManageOrganizations,
  canManagePlatformUsers,
  canRecordConfirmedTransactions,
  canRecordPendingTransactions,
  canViewAuditLogs,
  isPlatformOwnerOrAdmin,
} from "./roles";

describe("platform role capability matrix", () => {
  it("only the platform owner can manage other platform users", () => {
    expect(canManagePlatformUsers("platform_owner")).toBe(true);
    expect(canManagePlatformUsers("platform_admin")).toBe(false);
    expect(canManagePlatformUsers("platform_support")).toBe(false);
  });

  it("owner and admin can manage organizations, support cannot", () => {
    expect(canManageOrganizations("platform_owner")).toBe(true);
    expect(canManageOrganizations("platform_admin")).toBe(true);
    expect(canManageOrganizations("platform_support")).toBe(false);
  });

  it("isPlatformOwnerOrAdmin matches the union used across the console", () => {
    expect(isPlatformOwnerOrAdmin("platform_owner")).toBe(true);
    expect(isPlatformOwnerOrAdmin("platform_admin")).toBe(true);
    expect(isPlatformOwnerOrAdmin("platform_support")).toBe(false);
  });
});

describe("organization role capability matrix", () => {
  it("only administrators manage organization settings and users", () => {
    for (const role of ["finance_officer", "data_entry_clerk", "viewer"] as const) {
      expect(canManageOrganizationSettings(role)).toBe(false);
      expect(canManageOrganizationUsers(role)).toBe(false);
    }
    expect(canManageOrganizationSettings("administrator")).toBe(true);
    expect(canManageOrganizationUsers("administrator")).toBe(true);
  });

  it("administrator and finance officer can record confirmed transactions; clerks and viewers cannot", () => {
    expect(canRecordConfirmedTransactions("administrator")).toBe(true);
    expect(canRecordConfirmedTransactions("finance_officer")).toBe(true);
    expect(canRecordConfirmedTransactions("data_entry_clerk")).toBe(false);
    expect(canRecordConfirmedTransactions("viewer")).toBe(false);
  });

  it("data entry clerks can record pending transactions but not approve them", () => {
    expect(canRecordPendingTransactions("data_entry_clerk")).toBe(true);
    expect(canApproveTransactions("data_entry_clerk")).toBe(false);
  });

  it("viewers can neither record nor approve any transaction", () => {
    expect(canRecordPendingTransactions("viewer")).toBe(false);
    expect(canApproveTransactions("viewer")).toBe(false);
  });

  it("only administrators can view audit logs", () => {
    expect(canViewAuditLogs("administrator")).toBe(true);
    expect(canViewAuditLogs("finance_officer")).toBe(false);
  });
});

describe("organization status gating", () => {
  it("only trial and active organizations can sign into the portal", () => {
    expect(ACCESSIBLE_ORGANIZATION_STATUSES).toEqual(["trial", "active"]);
  });
});
