import { z } from "zod";

export const commitmentSchema = z.object({
  campaignId: z.string().trim().min(1, "Select a campaign"),
  contributorId: z.string().trim().min(1, "Select a contributor"),
  pledgedAmount: z.number().positive("Pledged amount must be greater than 0"),
  currency: z.string().trim().length(3, "Use a 3-letter currency code").toUpperCase(),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});
export type CommitmentInput = z.infer<typeof commitmentSchema>;
