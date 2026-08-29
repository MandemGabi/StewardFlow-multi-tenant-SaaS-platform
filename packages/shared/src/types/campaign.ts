import type { Database } from "../database.types";

export const CAMPAIGN_STATUSES = ["draft", "active", "completed", "cancelled"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: "Draft",
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
};

type CampaignRow = Database["public"]["Tables"]["campaigns"]["Row"];
type CampaignProgressRow = Database["public"]["Views"]["campaign_progress"]["Row"];

export interface Campaign {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  goalAmount: number | null;
  currency: string;
  startDate: string;
  endDate: string | null;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignProgress {
  campaignId: string;
  confirmedTotal: number;
  contributorCount: number;
  commitmentCount: number;
}

export function mapCampaignRow(row: CampaignRow): Campaign {
  return {
    id: row.id,
    organizationId: row.organization_id,
    name: row.name,
    description: row.description,
    goalAmount: row.goal_amount,
    currency: row.currency,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCampaignProgressRow(row: CampaignProgressRow): CampaignProgress {
  return {
    campaignId: row.campaign_id ?? "",
    confirmedTotal: Number(row.confirmed_total ?? 0),
    contributorCount: Number(row.contributor_count ?? 0),
    commitmentCount: Number(row.commitment_count ?? 0),
  };
}
