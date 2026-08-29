import { z } from "zod";
import { NOTIFICATION_CHANNELS } from "../types/notification";

export const notificationTemplateSchema = z.object({
  channel: z.enum(NOTIFICATION_CHANNELS),
  eventType: z.string().trim().max(100).optional().or(z.literal("")),
  name: z.string().trim().min(1, "Name is required").max(150),
  body: z.string().trim().min(1, "Message body is required").max(1600),
  isActive: z.boolean(),
});
export type NotificationTemplateInput = z.infer<typeof notificationTemplateSchema>;

export const broadcastSchema = z.object({
  channel: z.enum(NOTIFICATION_CHANNELS),
  message: z.string().trim().min(1, "Message is required").max(1600),
  contributorIds: z.array(z.string().trim().min(1)).min(1, "Select at least one recipient"),
});
export type BroadcastInput = z.infer<typeof broadcastSchema>;
