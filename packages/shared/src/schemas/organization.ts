import { z } from "zod";
import { ORGANIZATION_STATUSES } from "../roles";

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Enter a hex color, e.g. #1A2B3C");

export const organizationBrandingSchema = z.object({
  logoUrl: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
  primaryColor: hexColor.optional().or(z.literal("")),
  secondaryColor: hexColor.optional().or(z.literal("")),
  receiptFooter: z.string().trim().max(500, "Keep the receipt footer under 500 characters").optional().or(z.literal("")),
});
export type OrganizationBrandingInput = z.infer<typeof organizationBrandingSchema>;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Organization name must be at least 2 characters").max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(63)
    .regex(slugPattern, "Use lowercase letters, numbers, and hyphens only"),
  contactEmail: z.string().trim().min(1, "Contact email is required").email("Enter a valid email address"),
  contactPhone: z.string().trim().max(30).optional().or(z.literal("")),
  timezone: z.string().trim().min(1, "Timezone is required"),
  currency: z
    .string()
    .trim()
    .length(3, "Use a 3-letter ISO currency code, e.g. USD")
    .toUpperCase(),
  adminFirstName: z.string().trim().min(1, "First name is required").max(100),
  adminLastName: z.string().trim().min(1, "Last name is required").max(100),
  adminEmail: z.string().trim().min(1, "Administrator email is required").email("Enter a valid email address"),
});
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;

export const signupOrganizationSchema = z
  .object({
    name: z.string().trim().min(2, "Organization name must be at least 2 characters").max(200),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug must be at least 2 characters")
      .max(63)
      .regex(slugPattern, "Use lowercase letters, numbers, and hyphens only"),
    contactEmail: z.string().trim().min(1, "Contact email is required").email("Enter a valid email address"),
    contactPhone: z.string().trim().max(30).optional().or(z.literal("")),
    timezone: z.string().trim().min(1, "Timezone is required"),
    currency: z
      .string()
      .trim()
      .length(3, "Use a 3-letter ISO currency code, e.g. USD")
      .toUpperCase(),
    firstName: z.string().trim().min(1, "First name is required").max(100),
    lastName: z.string().trim().min(1, "Last name is required").max(100),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type SignupOrganizationInput = z.infer<typeof signupOrganizationSchema>;

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Organization name must be at least 2 characters").max(200),
  contactEmail: z.string().trim().min(1, "Contact email is required").email("Enter a valid email address"),
  contactPhone: z.string().trim().max(30).optional().or(z.literal("")),
  timezone: z.string().trim().min(1, "Timezone is required"),
  currency: z
    .string()
    .trim()
    .length(3, "Use a 3-letter ISO currency code, e.g. USD")
    .toUpperCase(),
  branding: organizationBrandingSchema,
});
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;

export const updateOrganizationStatusSchema = z.object({
  status: z.enum(ORGANIZATION_STATUSES),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});
export type UpdateOrganizationStatusInput = z.infer<typeof updateOrganizationStatusSchema>;
