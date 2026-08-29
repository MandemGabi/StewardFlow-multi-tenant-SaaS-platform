import type { Database } from "../database.types";

export const COMMITMENT_STATUSES = ["active", "completed", "cancelled"] as const;
export type CommitmentStatus = (typeof COMMITMENT_STATUSES)[number];

export const COMMITMENT_STATUS_LABELS: Record<CommitmentStatus, string> = {
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
};

type CommitmentRow = Database["public"]["Tables"]["commitments"]["Row"];
type CommitmentProgressRow = Database["public"]["Views"]["commitment_progress"]["Row"];

export interface Commitment {
  id: string;
  organizationId: string;
  campaignId: string;
  contributorId: string;
  pledgedAmount: number;
  currency: string;
  status: CommitmentStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommitmentProgress {
  commitmentId: string;
  pledgedAmount: number;
  confirmedTotal: number;
  outstandingBalance: number;
}

export function mapCommitmentRow(row: CommitmentRow): Commitment {
  return {
    id: row.id,
    organizationId: row.organization_id,
    campaignId: row.campaign_id,
    contributorId: row.contributor_id,
    pledgedAmount: row.pledged_amount,
    currency: row.currency,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCommitmentProgressRow(row: CommitmentProgressRow): CommitmentProgress {
  return {
    commitmentId: row.commitment_id ?? "",
    pledgedAmount: Number(row.pledged_amount ?? 0),
    confirmedTotal: Number(row.confirmed_total ?? 0),
    outstandingBalance: Number(row.outstanding_balance ?? 0),
  };
}
