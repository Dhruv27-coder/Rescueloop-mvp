-- ============================================================
-- RescueLoop privacy fix: remove donor_name and donor_email from public.donations
-- Run in the Supabase SQL Editor.
--
-- Why:
--   The donations RLS policy lets any signed-in user read available donations.
--   donor_name and donor_email on those rows exposed donor personal details.
--   The app needs only donor_org on donations (shown on listings) and donor_id
--   (ownership and RLS). Private contact details stay in public.donation_contacts.
--
-- What changes:
--   1. prepare_donation() no longer copies profiles.name or profiles.email into donations.
--   2. guard_donation_update() no longer checks the dropped columns.
--   3. Drops the index on donor_email.
--   4. Drops donor_name and donor_email columns from public.donations.
--   RLS policies, table grants, claims, contacts and other triggers are unchanged.
--   Existing donation rows and claims stay in place.
--   Admins can still read profiles (name, email) and donation_contacts.
-- ============================================================

begin;

-- 1. Donations on insert: keep donor_id, donor_org snapshot, status and timestamps.
create or replace function public.prepare_donation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles%rowtype;
begin
  if auth.uid() is not null then
    new.donor_id := auth.uid();
  end if;

  select * into p from public.profiles where id = new.donor_id;
  if not found then
    raise exception 'Donor profile not found';
  end if;

  new.donor_org := p.organization;
  new.status := 'available';
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

-- 2. Donations on update: still block ordinary users from changing donor identity or created_at.
create or replace function public.guard_donation_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id <> old.id then
    raise exception 'Donation id cannot change';
  end if;

  if (new.donor_id <> old.donor_id
      or new.donor_org <> old.donor_org
      or new.created_at <> old.created_at)
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Protected donation fields cannot be changed';
  end if;

  return new;
end;
$$;

-- 3. Index on the removed column.
drop index if exists public.donations_donor_email_idx;

-- 4. Remove donor personal fields. donor_org stays for listings.
alter table public.donations
  drop column if exists donor_name,
  drop column if exists donor_email;

commit;
