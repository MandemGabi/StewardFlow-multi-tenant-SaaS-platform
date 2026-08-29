/**
 * Client-side mirror of the SQL render_notification_template() function
 * used by the confirmation-chain trigger — used here only to preview a
 * template in the editor/broadcast composer before it's saved or sent.
 * The database function is the actual source of truth for messages that
 * go out automatically on transaction confirmation.
 */
export function renderNotificationTemplate(body: string, values: Record<string, string>): string {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.split(`{{${key}}}`).join(value ?? ""),
    body,
  );
}

export const SAMPLE_TEMPLATE_PREVIEW_VALUES: Record<string, string> = {
  organizationName: "Grace Community Church",
  contributorName: "Jane Doe",
  campaignName: "Building Fund 2026",
  amount: "50,000.00",
  receiptNumber: "RCPT-2026-000123",
  outstandingBalance: "150,000.00",
  transactionDate: "2026-08-14",
};
