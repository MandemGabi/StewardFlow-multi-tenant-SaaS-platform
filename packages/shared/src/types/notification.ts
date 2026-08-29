import type { Database } from "../database.types";

export const NOTIFICATION_CHANNELS = ["sms", "whatsapp"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_CHANNEL_LABELS: Record<NotificationChannel, string> = {
  sms: "SMS",
  whatsapp: "WhatsApp",
};

export const NOTIFICATION_STATUSES = ["pending", "sent", "failed", "retrying"] as const;
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

export const NOTIFICATION_STATUS_LABELS: Record<NotificationStatus, string> = {
  pending: "Pending",
  sent: "Sent",
  failed: "Failed",
  retrying: "Retrying",
};

export const NOTIFICATION_TEMPLATE_PLACEHOLDERS = [
  "organizationName",
  "contributorName",
  "campaignName",
  "amount",
  "receiptNumber",
  "outstandingBalance",
  "transactionDate",
] as const;

type NotificationTemplateRow = Database["public"]["Tables"]["notification_templates"]["Row"];
type NotificationQueueRow = Database["public"]["Tables"]["notification_queue"]["Row"];

export interface NotificationTemplate {
  id: string;
  organizationId: string;
  channel: NotificationChannel;
  eventType: string | null;
  name: string;
  body: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationQueueItem {
  id: string;
  organizationId: string;
  contributorId: string | null;
  channel: NotificationChannel;
  recipientPhone: string;
  templateId: string | null;
  renderedMessage: string;
  relatedTransactionId: string | null;
  status: NotificationStatus;
  attemptCount: number;
  lastAttemptedAt: string | null;
  sentAt: string | null;
  errorMessage: string | null;
  scheduledFor: string | null;
  createdAt: string;
}

export function mapNotificationTemplateRow(row: NotificationTemplateRow): NotificationTemplate {
  return {
    id: row.id,
    organizationId: row.organization_id,
    channel: row.channel,
    eventType: row.event_type,
    name: row.name,
    body: row.body,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapNotificationQueueRow(row: NotificationQueueRow): NotificationQueueItem {
  return {
    id: row.id,
    organizationId: row.organization_id,
    contributorId: row.contributor_id,
    channel: row.channel,
    recipientPhone: row.recipient_phone,
    templateId: row.template_id,
    renderedMessage: row.rendered_message,
    relatedTransactionId: row.related_transaction_id,
    status: row.status,
    attemptCount: row.attempt_count,
    lastAttemptedAt: row.last_attempted_at,
    sentAt: row.sent_at,
    errorMessage: row.error_message,
    scheduledFor: row.scheduled_for,
    createdAt: row.created_at,
  };
}
