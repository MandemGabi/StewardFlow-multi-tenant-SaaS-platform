import { z } from "zod";

// webhookUrl is what process-notification-queue actually dispatches
// through — a provider-agnostic HTTP endpoint (your own relay, Zapier,
// Make, or a vendor's native webhook) that receives { to, message,
// senderId } and forwards it to the org's real SMS/WhatsApp vendor.
export const smsProviderSchema = z.object({
  provider: z.string().trim().min(1, "Select a provider"),
  senderId: z.string().trim().max(20).optional().or(z.literal("")),
  webhookUrl: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
  apiKey: z.string().trim().optional().or(z.literal("")),
  apiSecret: z.string().trim().optional().or(z.literal("")),
});
export type SmsProviderInput = z.infer<typeof smsProviderSchema>;

export const whatsappProviderSchema = z.object({
  provider: z.string().trim().min(1, "Select a provider"),
  phoneNumberId: z.string().trim().optional().or(z.literal("")),
  webhookUrl: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
  apiKey: z.string().trim().optional().or(z.literal("")),
});
export type WhatsappProviderInput = z.infer<typeof whatsappProviderSchema>;

export const updateOrganizationSettingsSchema = z.object({
  receiptPrefix: z
    .string()
    .trim()
    .min(1, "Receipt prefix is required")
    .max(10, "Keep the prefix short, e.g. RCPT"),
  defaultCurrency: z.string().trim().length(3).toUpperCase(),
  fiscalYearStartMonth: z.number().int().min(1).max(12),
  smsProvider: smsProviderSchema.optional(),
  whatsappProvider: whatsappProviderSchema.optional(),
});
export type UpdateOrganizationSettingsInput = z.infer<typeof updateOrganizationSettingsSchema>;
