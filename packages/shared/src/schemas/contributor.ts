import { z } from "zod";

export const createContributorTypeSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
});
export type CreateContributorTypeInput = z.infer<typeof createContributorTypeSchema>;

export const contributorSchema = z.object({
  contributorTypeId: z.string().trim().min(1, "Select a contributor type"),
  displayName: z.string().trim().min(1, "Display name is required").max(200),
  firstName: z.string().trim().max(100).optional().or(z.literal("")),
  lastName: z.string().trim().max(100).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  isAnonymous: z.boolean(),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});
export type ContributorInput = z.infer<typeof contributorSchema>;
