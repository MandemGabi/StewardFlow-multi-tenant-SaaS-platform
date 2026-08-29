import type { Database, Json } from "../database.types";
import type { OrganizationRole, OrganizationStatus } from "../roles";

type OrganizationRow = Database["public"]["Tables"]["organizations"]["Row"];
type OrganizationUserRow = Database["public"]["Tables"]["organization_users"]["Row"];
type OrganizationSettingsRow = Database["public"]["Tables"]["organization_settings"]["Row"];

export interface OrganizationBranding {
  logoUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  receiptFooter: string | null;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
  subscriptionPlan: string;
  subscriptionStatus: string;
  timezone: string;
  currency: string;
  contactEmail: string;
  contactPhone: string | null;
  branding: OrganizationBranding;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationUser {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  firstName: string;
  lastName: string;
  isActive: boolean;
  invitedAt: string;
  joinedAt: string | null;
  createdAt: string;
}

export interface OrganizationSettings {
  organizationId: string;
  receiptPrefix: string;
  defaultCurrency: string;
  fiscalYearStartMonth: number;
  smsProvider: Record<string, unknown>;
  whatsappProvider: Record<string, unknown>;
}

function readBranding(branding: OrganizationRow["branding"]): OrganizationBranding {
  const raw = (branding ?? {}) as Record<string, unknown>;
  return {
    logoUrl: typeof raw.logoUrl === "string" ? raw.logoUrl : null,
    primaryColor: typeof raw.primaryColor === "string" ? raw.primaryColor : null,
    secondaryColor: typeof raw.secondaryColor === "string" ? raw.secondaryColor : null,
    receiptFooter: typeof raw.receiptFooter === "string" ? raw.receiptFooter : null,
  };
}

export function mapOrganizationRow(row: OrganizationRow): Organization {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    status: row.status,
    subscriptionPlan: row.subscription_plan,
    subscriptionStatus: row.subscription_status,
    timezone: row.timezone,
    currency: row.currency,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    branding: readBranding(row.branding),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapOrganizationUserRow(row: OrganizationUserRow): OrganizationUser {
  return {
    id: row.id,
    organizationId: row.organization_id,
    userId: row.user_id,
    role: row.role,
    firstName: row.first_name,
    lastName: row.last_name,
    isActive: row.is_active,
    invitedAt: row.invited_at,
    joinedAt: row.joined_at,
    createdAt: row.created_at,
  };
}

export function mapOrganizationSettingsRow(row: OrganizationSettingsRow): OrganizationSettings {
  return {
    organizationId: row.organization_id,
    receiptPrefix: row.receipt_prefix,
    defaultCurrency: row.default_currency,
    fiscalYearStartMonth: row.fiscal_year_start_month,
    smsProvider: (row.sms_provider ?? {}) as Record<string, unknown>,
    whatsappProvider: (row.whatsapp_provider ?? {}) as Record<string, unknown>,
  };
}

interface OrganizationBrandingLike {
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  receiptFooter?: string | null;
}

export function organizationBrandingToJson(branding: OrganizationBrandingLike): Json {
  return {
    logoUrl: branding.logoUrl ?? "",
    primaryColor: branding.primaryColor ?? "",
    secondaryColor: branding.secondaryColor ?? "",
    receiptFooter: branding.receiptFooter ?? "",
  };
}
