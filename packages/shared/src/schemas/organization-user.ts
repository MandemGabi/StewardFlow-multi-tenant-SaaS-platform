import { z } from "zod";
import { ORGANIZATION_ROLES } from "../roles";

export const inviteOrganizationUserSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  role: z.enum(ORGANIZATION_ROLES),
});
export type InviteOrganizationUserInput = z.infer<typeof inviteOrganizationUserSchema>;

export const updateOrganizationUserRoleSchema = z.object({
  role: z.enum(ORGANIZATION_ROLES),
});
export type UpdateOrganizationUserRoleInput = z.infer<typeof updateOrganizationUserRoleSchema>;
