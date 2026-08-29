-- StewardFlow — derived financial views. Campaign totals, commitment
-- outstanding balances, and contributor totals are NEVER stored columns —
-- they're computed here from confirmed transactions every time they're
-- queried, so they can never drift out of sync with reality.
--
-- security_invoker = true means these views enforce RLS as the querying
-- user, not the view owner — an org member only ever sees their own
-- organization's rows through these views, same as querying the base
-- tables directly.
--
-- Each side is pre-aggregated in its own subquery before joining, to
-- avoid a Cartesian-product fan-out (joining two "many" sides of a
-- one-to-many relationship directly would multiply and inflate sums).

create view public.campaign_progress
with (security_invoker = true) as
select
  c.id as campaign_id,
  c.organization_id,
  c.status,
  coalesce(tx.confirmed_total, 0) as confirmed_total,
  coalesce(tx.contributor_count, 0) as contributor_count,
  coalesce(cm.commitment_count, 0) as commitment_count
from public.campaigns c
left join (
  select
    campaign_id,
    sum(amount) as confirmed_total,
    count(distinct contributor_id) as contributor_count
  from public.transactions
  where status = 'confirmed'
  group by campaign_id
) tx on tx.campaign_id = c.id
left join (
  select campaign_id, count(*) as commitment_count
  from public.commitments
  where status = 'active'
  group by campaign_id
) cm on cm.campaign_id = c.id;

create view public.commitment_progress
with (security_invoker = true) as
select
  co.id as commitment_id,
  co.organization_id,
  co.campaign_id,
  co.contributor_id,
  co.status,
  co.pledged_amount,
  coalesce(sum(t.amount) filter (where t.status = 'confirmed'), 0) as confirmed_total,
  co.pledged_amount - coalesce(sum(t.amount) filter (where t.status = 'confirmed'), 0) as outstanding_balance
from public.commitments co
left join public.transactions t on t.commitment_id = co.id
group by co.id;

create view public.contributor_summary
with (security_invoker = true) as
select
  c.id as contributor_id,
  c.organization_id,
  coalesce(tx.total_confirmed, 0) as total_confirmed,
  coalesce(oc.total_outstanding, 0) as total_outstanding
from public.contributors c
left join (
  select contributor_id, sum(amount) as total_confirmed
  from public.transactions
  where status = 'confirmed'
  group by contributor_id
) tx on tx.contributor_id = c.id
left join (
  select contributor_id, sum(greatest(pledged_amount - confirmed_total, 0)) as total_outstanding
  from public.commitment_progress
  where status = 'active'
  group by contributor_id
) oc on oc.contributor_id = c.id;
