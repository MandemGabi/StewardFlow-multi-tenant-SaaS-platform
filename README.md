# StewardFlow

Multi-tenant stewardship, campaign, and financial management platform, built and maintained by FMG Media Ltd.

This repository implements the full V1 platform: multi-tenant foundation (organizations, auth, roles), and the complete stewardship engine — Contributors, Campaigns, Commitments, Transactions/Receipts, Communications, Reports, Administration, and Platform System Settings.

## Repository layout

```
apps/
  platform-console/       FMG Media's internal app — manages organizations, subscriptions, platform users
  organization-portal/     Customer-facing app — each organization's stewardship workspace
packages/
  ui/                       Shared shadcn/ui-style component library + Tailwind theme
  shared/                   Zod schemas, role/permission matrix, generated Supabase types, query-key factories
  supabase-client/          Typed Supabase client factory, auth context, auth-aware React Query hooks
supabase/
  migrations/               SQL migrations (schema, RLS, triggers, helper functions, derived views)
  functions/                Edge Functions
  tests/database/           pgTAP tests proving tenant isolation and financial invariants
```

## Modules

| Module | Where |
|---|---|
| Foundation, Organizations, Auth, Roles | `apps/platform-console`, `apps/organization-portal/src/features/{auth,organization-settings,organization-users}` |
| Contributors (+ configurable contributor types) | `apps/organization-portal/src/features/contributors` |
| Campaigns | `apps/organization-portal/src/features/campaigns` |
| Commitments (one active per contributor+campaign, DB-enforced) | `apps/organization-portal/src/features/commitments` |
| Transactions — pending/confirmed/rejected, reversals/adjustments | `apps/organization-portal/src/features/transactions` |
| Receipts — one per confirmed transaction, print/PDF | `apps/organization-portal/src/features/receipts` |
| Communications — templates, queue, broadcasts | `apps/organization-portal/src/features/communications` |
| Reports — CSV/Excel/print export | `apps/organization-portal/src/features/reports` |
| Administration — audit log viewer | `apps/organization-portal/src/features/administration` |
| Platform System Settings — org-creation defaults | `apps/platform-console/src/features/system-settings` |

## Prerequisites

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (already available here via `npx supabase`)
- Docker Desktop, if you want to run Supabase locally (`supabase start`) rather than only against your hosted project
- An existing Supabase project (URL + anon key + service role key)

## Setup

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Link this repo to your Supabase project**

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   ```

3. **Apply the migrations to your project**

   ```bash
   npx supabase db push
   ```

   This creates the enums, tables, RLS policies, helper functions, and triggers described in `supabase/migrations`.

4. **Regenerate TypeScript types** (keeps `packages/shared/src/database.types.ts` in sync with the real schema)

   ```bash
   npx supabase gen types typescript --project-id <your-project-ref> --schema public > packages/shared/src/database.types.ts
   ```

5. **Configure app environment variables**

   Copy the example env files and fill in your project's URL and anon key:

   ```bash
   cp apps/platform-console/.env.example apps/platform-console/.env
   cp apps/organization-portal/.env.example apps/organization-portal/.env
   ```

6. **Deploy the Edge Functions and set their secrets**

   ```bash
   npx supabase functions deploy create-organization invite-organization-user signup-organization confirm-transaction reject-transaction create-adjustment send-broadcast process-notification-queue
   npx supabase secrets set ORGANIZATION_PORTAL_URL=https://your-organization-portal-domain
   ```

   `ORGANIZATION_PORTAL_URL` is what invite/reset emails redirect to (`/set-password`) — set it to wherever the Organization Portal is actually reachable (`http://localhost:5174` for local dev).

7. **Create the first Platform Owner**

   The very first platform user has no one to invite them, so create them once by hand: create an auth user for yourself (via the Supabase dashboard or `supabase.auth.admin.createUser`), then insert a matching row:

   ```sql
   insert into public.platform_users (id, role, first_name, last_name)
   values ('<your-auth-user-id>', 'platform_owner', 'Your', 'Name');
   ```

## Development

```bash
pnpm dev          # runs both apps in parallel (platform-console on :5173, organization-portal on :5174)
pnpm build        # builds every app and package
pnpm typecheck    # typechecks every workspace
pnpm lint         # lints every app
pnpm test         # runs Vitest across all workspaces
```

## Testing the RLS boundary

The multi-tenant isolation guarantee (an organization can never see another organization's data) is enforced entirely by Postgres Row-Level Security, and is tested with pgTAP against a real local Postgres instance:

```bash
npx supabase test db
```

See `supabase/tests/database/organizations_rls.test.sql` (Module 1) and `financial_core_rls.test.sql` (Contributors/Campaigns/Commitments/Transactions/Receipts — tenant isolation, the one-active-commitment guarantee, and confirmed-transaction immutability).

## Architecture notes

- **Multi-tenancy**: every business table carries `organization_id` and is protected by RLS policies that check `is_org_member()` / `has_org_role()` (see `supabase/migrations/20260814000005_rls_policies.sql`). Platform staff (`platform_users`) bypass tenant scoping entirely via `is_platform_user()`; a database trigger guarantees no single account can ever be both a platform user and an organization user.
- **Audit logging**: `audit_logs` is insert-only and can only be written via the `SECURITY DEFINER` function `log_audit_event()`, called from the generic `tg_audit_log()` trigger. No client role has direct INSERT rights on the table.
- **Dynamic branding**: an organization's logo/colors/receipt footer live in `organizations.branding` (jsonb) and are applied at runtime as CSS custom property overrides (`apps/organization-portal/src/features/branding/use-apply-branding.ts`) — no code changes or rebuilds are needed per organization.
- **Edge Functions vs. direct queries**: ordinary reads/writes go straight through RLS-protected `supabase-js` calls. Edge Functions exist only where a service-role key or extra validation is genuinely needed (`create-organization`, `invite-organization-user` — creating `auth.users` records; `confirm-transaction`, `reject-transaction`, `create-adjustment` — clean error messages around the RLS/trigger gates; `send-broadcast`; `process-notification-queue` — a system job spanning every org's queue). Every other write runs as the calling user so `audit_logs.actor_user_id` is always correctly attributed.
- **Financial immutability**: once a `transactions` row is `confirmed` or `rejected`, a trigger (`prevent_finalized_transaction_update`) blocks every further UPDATE at the database level — corrections only ever happen via a new `reversal`/`adjustment` row referencing the original (`create-adjustment` Edge Function).
- **The automatic confirmation chain**: the moment a transaction becomes `confirmed` (whether inserted that way directly by a Finance Officer, or transitioned from `pending`), two triggers fire automatically: `handle_transaction_confirmed_receipt` mints a unique receipt number and inserts the `receipts` row; `handle_transaction_confirmed_notifications` renders every matching active template and enqueues SMS/WhatsApp `notification_queue` rows. The existing `tg_audit_log()` trigger covers the audit entry. No application code runs any of this — it is a database-level guarantee.
- **Nothing calculated is ever stored**: campaign totals, commitment outstanding balances, and contributor totals are `security_invoker` SQL views (`campaign_progress`, `commitment_progress`, `contributor_summary`) computed live from confirmed transactions, and they automatically enforce the querying user's RLS.
- **Notification delivery is provider-agnostic**: `process-notification-queue` dispatches through a webhook URL each organization configures in Organization Settings (`sms_provider.webhookUrl` / `whatsapp_provider.webhookUrl`), rather than hard-coding one SMS/WhatsApp vendor's API.
#   S t e w a r d F l o w - m u l t i - t e n a n t - S a a S - p l a t f o r m  
 