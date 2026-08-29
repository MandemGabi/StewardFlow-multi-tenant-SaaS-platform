import type { Database } from "../database.types";

type PlatformSettingsRow = Database["public"]["Tables"]["platform_settings"]["Row"];

export interface DefaultContributorType {
  name: string;
}

export interface DefaultNotificationTemplate {
  channel: "sms" | "whatsapp";
  eventType: string;
  name: string;
  body: string;
}

export interface PlatformSettings {
  defaultContributorTypes: DefaultContributorType[];
  defaultNotificationTemplates: DefaultNotificationTemplate[];
  updatedAt: string;
}

export function mapPlatformSettingsRow(row: PlatformSettingsRow): PlatformSettings {
  return {
    defaultContributorTypes: (row.default_contributor_types ?? []) as unknown as DefaultContributorType[],
    defaultNotificationTemplates:
      (row.default_notification_templates ?? []) as unknown as DefaultNotificationTemplate[],
    updatedAt: row.updated_at,
  };
}
