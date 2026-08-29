import { z } from "zod";
import { CAMPAIGN_STATUSES } from "../types/campaign";

export const campaignSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
    description: z.string().trim().max(2000).optional().or(z.literal("")),
    goalAmount: z
      .union([z.number().positive("Goal must be greater than 0"), z.literal(null)])
      .optional(),
    currency: z.string().trim().length(3, "Use a 3-letter currency code").toUpperCase(),
    startDate: z.string().trim().min(1, "Start date is required"),
    endDate: z.string().trim().optional().or(z.literal("")),
    status: z.enum(CAMPAIGN_STATUSES),
  })
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });
export type CampaignInput = z.infer<typeof campaignSchema>;
