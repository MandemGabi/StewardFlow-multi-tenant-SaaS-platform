import { invokeFunction, type TypedSupabaseClient } from "@stewardflow/supabase-client";
import type { SignupOrganizationInput } from "@stewardflow/shared";

export async function signupOrganization(
  supabase: TypedSupabaseClient,
  input: SignupOrganizationInput,
): Promise<{ organizationId: string }> {
  return invokeFunction(supabase, "signup-organization", input);
}
