import type { Database } from "../database.types";

type ContributorTypeRow = Database["public"]["Tables"]["contributor_types"]["Row"];
type ContributorRow = Database["public"]["Tables"]["contributors"]["Row"];
type ContributorSummaryRow = Database["public"]["Views"]["contributor_summary"]["Row"];

export interface ContributorType {
  id: string;
  organizationId: string;
  name: string;
  isSystem: boolean;
  isActive: boolean;
}

export interface Contributor {
  id: string;
  organizationId: string;
  contributorTypeId: string;
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  isAnonymous: boolean;
  isActive: boolean;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContributorSummary {
  contributorId: string;
  totalConfirmed: number;
  totalOutstanding: number;
}

export function mapContributorTypeRow(row: ContributorTypeRow): ContributorType {
  return {
    id: row.id,
    organizationId: row.organization_id,
    name: row.name,
    isSystem: row.is_system,
    isActive: row.is_active,
  };
}

export function mapContributorRow(row: ContributorRow): Contributor {
  return {
    id: row.id,
    organizationId: row.organization_id,
    contributorTypeId: row.contributor_type_id,
    displayName: row.display_name,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    isAnonymous: row.is_anonymous,
    isActive: row.is_active,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapContributorSummaryRow(row: ContributorSummaryRow): ContributorSummary {
  return {
    contributorId: row.contributor_id ?? "",
    totalConfirmed: Number(row.total_confirmed ?? 0),
    totalOutstanding: Number(row.total_outstanding ?? 0),
  };
}
