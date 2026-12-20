-- ============================================================
-- RescueLoop Phase 4C: real collection confirmation
-- Run in the Supabase SQL Editor.
--
-- What this adds:
--   1. A SECURITY DEFINER RPC complete_claim(claim_id uuid) that:
--      - rejects unauthenticated calls and non-NGO callers
--      - verifies auth.uid() matches claims.ngo_id (never trusts an org name)
--      - verifies the caller's profile role is 'ngo' via public.profiles
--      - rejects already-completed claims
--      - verifies the donation is currently claimed
--      - sets claims.completed_at and donations.status = 'completed'
--        atomically in one transaction
--      - writes exactly one activity_logs entry
--      - uses a locked safe search_path
--   2. An execute-permission grant so only signed-in NGOs (via the anon client)
--      can call it; the function body enforces NGO-only access by ngo_id.
--   Existing tables, columns, triggers, RLS policies and grants are untouched.
--   No new trigger is created — the RPC writes the single completion log entry.
--   Existing test accounts, donations and claims are not modified or deleted.
-- ============================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. RPC: mark a claim as completed (collection confirmed)
-- ---------------------------------------------------------------------------

create or replace function public.complete_claim(claim_id uuid)
returns table(status text, completed_at timestamptz, claimed_at timestamptz, donation_id uuid)
language plpgsql
security definer
set search_path = ''
as $$

declare
  v_claim record;
  v_donation record;
  v_now   timestamptz := now();
  v_profile public.profiles%rowtype;
begin

  -- Require an authenticated caller.
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  -- Verify the caller's profile role is 'ngo'.
  select * into v_profile
  from public.profiles
  where id = auth.uid();

  if v_profile is null or v_profile.role != 'ngo' then
    raise exception 'Only NGOs can complete claims' using errcode = '42501';
  end if;

  -- Fetch the claim the caller is trying to complete.
  select * into v_claim
  from public.claims
  where id = claim_id
  for update;

  if v_claim is null then
    raise exception 'No claim found for the given claim id' using errcode = '23503';
  end if;

  -- Only the claiming NGO can complete the claim. We match on ngo_id, never on an org name
  -- that the frontend could fabricate.
  if v_claim.ngo_id <> auth.uid() then
    raise exception 'Only the claiming NGO can complete this claim' using errcode = '42501';
  end if;

  -- Refuse to complete an already-completed claim.
  if v_claim.completed_at is not null then
    raise exception 'This claim has already been completed' using errcode = '23505';
  end if;

  -- Fetch and lock the linked donation so no other transaction changes it underneath us.
  select * into v_donation
  from public.donations
  where id = v_claim.donation_id
  for update;

  if v_donation is null then
    raise exception 'Linked donation not found' using errcode = '23503';
  end if;

  -- The donation must be claimed before it can be marked completed.
  if v_donation.status <> 'claimed' then
    raise exception 'This donation is not currently claimed' using errcode = '42501';
  end if;

  -- Mark the claim completed and the donation as collected, in one transaction.
  update public.claims
  set completed_at = v_now
  where id = claim_id;

  update public.donations
  set status = 'completed',
      updated_at = v_now
  where id = v_claim.donation_id;

  -- Write exactly one completion activity log entry, if the activity_logs table exists.
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'activity_logs') then
    insert into public.activity_logs (id, type, donation_id, actor_id, actor_org, food_name, detail, created_at)
    values (
      gen_random_uuid(),
      'completed',
      v_claim.donation_id,
      auth.uid(),
      coalesce(v_claim.ngo_org, 'an NGO'),
      v_donation.food_name,
      format('Claim %s for "%s" was marked as collected by %s.',
        v_claim.id::text,
        v_donation.food_name,
        coalesce(v_claim.ngo_org, 'an NGO')),
      v_now
    );
  end if;

  -- Return the updated claim details to the caller.
  status     := 'completed';
  completed_at := v_now;
  claimed_at  := v_claim.claimed_at;
  donation_id := v_claim.donation_id;

  return next;
end
$$;

-- ---------------------------------------------------------------------------
-- 2. Permission grants: only authenticated users can execute this function.
--    Revoke default PUBLIC and Supabase API-role grants first.
-- ---------------------------------------------------------------------------

revoke all on function public.complete_claim(uuid) from PUBLIC;
revoke all on function public.complete_claim(uuid) from anon;
revoke all on function public.complete_claim(uuid) from authenticated;
grant execute on function public.complete_claim(uuid) to authenticated;

commit;

-- ---------------------------------------------------------------------------
-- Quick checks you can run in the SQL Editor after applying this migration.
-- These do not change data; they only report the current schema state.
-- ---------------------------------------------------------------------------

-- select column_name, data_type, is_nullable
-- from information_schema.columns
-- where table_schema = 'public'
--   and table_name in ('claims', 'activity_logs')
--   and column_name in ('completed_at', 'type', 'donation_id', 'actor_id', 'actor_org', 'food_name', 'detail', 'created_at', 'ngo_id')
-- order by table_name, column_name;

-- select proname, prosecdef, proretset, proargnames
-- from pg_proc
-- where pronamespace = 'public'::regnamespace
--   and proname = 'complete_claim';