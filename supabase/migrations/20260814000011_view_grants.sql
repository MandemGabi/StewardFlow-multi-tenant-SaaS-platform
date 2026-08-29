-- Defensive fix: explicitly grant SELECT on the derived financial views
-- to authenticated (and platform-facing anon-safe) roles. Supabase's
-- default privileges on the public schema normally extend to views
-- automatically (views fall under "TABLES" in Postgres's
-- ALTER DEFAULT PRIVILEGES model), but that inheritance is easy to get
-- wrong across schema/timing edge cases — and a missing grant here would
-- silently break the dashboard, campaign/commitment progress, and half
-- the Reports module with a bare "permission denied for view" error that
-- never surfaces at build time. RLS (security_invoker on each view)
-- still fully governs which rows are visible; this only grants the
-- ability to query the view at all.

grant select on public.campaign_progress to authenticated;
grant select on public.commitment_progress to authenticated;
grant select on public.contributor_summary to authenticated;
