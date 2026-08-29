import { z } from "zod";

export const defaultContributorTypeSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
});

export const defaultNotificationTemplateSchema = z.object({
  channel: z.enum(["sms", "whatsapp"]),
  eventType: z.string().trim().min(1, "Event type is required").max(100),
  name: z.string().trim().min(1, "Name is required").max(150),
  body: z.string().trim().min(1, "Message body is required").max(1600),
});

export const platformSettingsSchema = z.object({
  defaultContributorTypes: z.array(defaultContributorTypeSchema).min(1, "Add at least one contributor type"),
  defaultNotificationTemplates: z.array(defaultNotificationTemplateSchema),
});
export type PlatformSettingsInput = z.infer<typeof platformSettingsSchema>;
