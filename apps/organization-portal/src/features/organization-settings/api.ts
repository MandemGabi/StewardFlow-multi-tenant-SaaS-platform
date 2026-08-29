import type { TypedSupabaseClient } from "@stewardflow/supabase-client";
import {
  mapOrganizationSettingsRow,
  type OrganizationSettings,
  type UpdateOrganizationSettingsInput,
} from "@stewardflow/shared";

export async function fetchOrganizationSettings(
  supabase: TypedSupabaseClient,
  organizationId: string,
): Promise<OrganizationSettings> {
  const { data, error } = await supabase
    .from("organization_settings")
    .select("*")
    .eq("organization_id", organizationId)
    .single();
  if (error) throw error;
  return mapOrganizationSettingsRow(data);
}

export async function updateOrganizationSettings(
  supabase: TypedSupabaseClient,
  organizationId: string,
  input: UpdateOrganizationSettingsInput,
): Promise<OrganizationSettings> {
  const { data, error } = await supabase
    .from("organization_settings")
    .update({
      receipt_prefix: input.receiptPrefix,
      default_currency: input.defaultCurrency,
      fiscal_year_start_month: input.fiscalYearStartMonth,
      sms_provider: input.smsProvider ?? {},
      whatsapp_provider: input.whatsappProvider ?? {},
    })
    .eq("organization_id", organizationId)
    .select("*")
    .single();
  if (error) throw error;
  return mapOrganizationSettingsRow(data);
}
