import type { Donation, DonationCategory, DonationStatus, DonationUnit, NewDonationInput } from '../types'
import { isSupabaseConfigured, supabase } from './supabase'

interface DonationRow {
  id: string
  donor_id: string
  donor_org: string
  food_name: string
  category: DonationCategory
  quantity: number | string
  unit: DonationUnit
  description: string
  image_url: string | null
  pickup_location: string
  pickup_deadline: string
  status: DonationStatus
  created_at: string
}

interface ContactRow {
  donation_id: string
  contact_name: string
  contact_phone: string
  contact_email: string
}

interface ClaimRow {
  donation_id: string
  ngo_org: string
  claimed_at: string
  completed_at: string | null
}

interface NgoClaimRow extends ClaimRow {
  id: string
  ngo_id: string
}

const DONATION_COLUMNS =
  'id, donor_id, donor_org, food_name, category, quantity, unit, description, image_url, pickup_location, pickup_deadline, status, created_at'

// Public NGO listings do not request donor identity or email columns.
const LISTING_COLUMNS =
  'id, donor_org, food_name, category, quantity, unit, description, image_url, pickup_location, pickup_deadline, status, created_at'

const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured. Add the project URL and publishable key to the .env file, then restart the dev server.'

function friendlyDbError(error: { code?: string; message?: string } | null | undefined, fallback: string): string {
  const message = (error?.message ?? '').toLowerCase()
  const code = error?.code ?? ''
  if (code === '42501' || message.includes('row-level security') || message.includes('permission denied')) {
    return 'You do not have permission to do this. Sign in again as a donor and try again.'
  }
  if (code === '23514' || message.includes('pickup deadline') || message.includes('violates check constraint')) {
    return 'Some donation details are not valid. Check the fields and the pickup deadline, then try again.'
  }
  if (code === '22003' || message.includes('out of range')) {
    return 'The quantity or another number is too large. Use a smaller value and try again.'
  }
  if (message.includes('failed to fetch') || message.includes('networkerror') || message.includes('load failed')) {
    return 'Cannot reach the server. Check your internet connection and try again.'
  }
  return fallback
}

function friendlyClaimError(error: { code?: string; message?: string } | null | undefined): string {
  const message = (error?.message ?? '').toLowerCase()
  const code = error?.code ?? ''
  if (code === '23505' || message.includes('duplicate key')) {
    return 'This donation has already been claimed. Refresh the list to see the latest listings.'
  }
  if (message.includes('no longer available')) {
    return 'This donation has already been claimed by another NGO. Refresh the list to see the latest listings.'
  }
  if (code === '42501' || message.includes('row-level security') || message.includes('permission denied')) {
    // RLS blocks the claim when the donation is already taken or the account is not an NGO.
    return 'This donation is no longer available to claim, or your account cannot claim it. Refresh the list and try again.'
  }
  if (code === '23503') {
    return 'Your NGO profile could not be found. Sign out and sign in again.'
  }
  if (message.includes('failed to fetch') || message.includes('networkerror') || message.includes('load failed')) {
    return 'Cannot reach the server. Check your internet connection and try again.'
  }
  return 'Could not claim this donation. Refresh the list and try again.'
}

function friendlyCompleteError(error: { code?: string; message?: string } | null | undefined): string {
  const message = (error?.message ?? '').toLowerCase()
  const code = error?.code ?? ''
  if (code === '23505' || message.includes('no claim found') || message.includes('already been completed')) {
    return 'This claim could not be found or is already marked as collected. Refresh the list and check the details.'
  }
  if (message.includes('only the claiming ngo') || message.includes('not currently claimed')) {
    return 'Only the NGO that claimed this donation can mark it as collected. Refresh the list and try again.'
  }
  if (code === '42501' || message.includes('row-level security') || message.includes('permission denied')) {
    return 'You do not have permission to complete this claim. Sign in again as the claiming NGO and try again.'
  }
  if (message.includes('failed to fetch') || message.includes('networkerror') || message.includes('load failed')) {
    return 'Cannot reach the server. Check your internet connection and try again.'
  }
  return 'Could not complete this claim. Refresh the list and try again.'
}

function mapDonation(row: DonationRow, contact?: ContactRow, claim?: ClaimRow): Donation {
  return {
    id: row.id,
    foodName: row.food_name,
    category: row.category,
    quantity: Number(row.quantity),
    unit: row.unit,
    description: row.description,
    image: row.image_url ?? undefined,
    pickupLocation: row.pickup_location,
    pickupDeadline: row.pickup_deadline,
    contactName: contact?.contact_name ?? '',
    contactPhone: contact?.contact_phone ?? '',
    contactEmail: contact?.contact_email ?? '',
    status: row.status,
    donorOrg: row.donor_org,
    createdAt: row.created_at,
    claimedBy: claim?.ngo_org || undefined,
    claimedAt: claim?.claimed_at ?? undefined,
    completedAt: claim?.completed_at ?? undefined,
    source: 'database',
  }
}

/**
 * Create a donation and its private contact row for the signed-in donor.
 * donor_org and status are filled by the database trigger. Donor personal details stay out of donations.
 * If the contact row fails, the new donation is deleted so no listing is left without contact details.
 */
export async function createDonationWithContact(input: NewDonationInput, userId: string): Promise<Donation> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)
  if (!userId) throw new Error('Sign in again to create a donation.')

  // Never send donor_org, status or timestamps from the frontend. Only donor_id and listing fields are sent.
  const { data: donationData, error: donationError } = await supabase
    .from('donations')
    .insert({
      donor_id: userId,
      food_name: input.foodName,
      category: input.category,
      quantity: input.quantity,
      unit: input.unit,
      description: input.description,
      pickup_location: input.pickupLocation,
      pickup_deadline: input.pickupDeadline,
    })
    .select(DONATION_COLUMNS)
    .single()

  if (donationError || !donationData) {
    throw new Error(friendlyDbError(donationError, 'Could not publish the donation. Try again.'))
  }

  const row = donationData as DonationRow
  const contact: ContactRow = {
    donation_id: row.id,
    contact_name: input.contactName,
    contact_phone: input.contactPhone,
    contact_email: input.contactEmail,
  }

  const { error: contactError } = await supabase.from('donation_contacts').insert(contact)

  if (contactError) {
    // Remove the donation that has no contact details, so it is not left published.
    const { data: removed, error: cleanupError } = await supabase
      .from('donations')
      .delete()
      .eq('id', row.id)
      .eq('donor_id', userId)
      .select('id')

    if (cleanupError || !removed || removed.length === 0) {
      throw new Error(
        'The donation was saved, but its contact details did not save, and cleanup failed. Do not retry yet. Sign out and sign in again, then contact support.',
      )
    }
    throw new Error(
      'The donation was not published because its contact details could not be saved. Nothing was left in your account. Try again.',
    )
  }

  return mapDonation(row, contact)
}

/** Load the signed-in donor's donations, with contacts and claims that RLS allows this user to read. */
export async function fetchDonorDonations(userId: string): Promise<Donation[]> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)

  const { data: donationData, error: donationError } = await supabase
    .from('donations')
    .select(DONATION_COLUMNS)
    .eq('donor_id', userId)
    .order('created_at', { ascending: false })

  if (donationError) {
    throw new Error(friendlyDbError(donationError, 'Could not load your donations. Try again.'))
  }

  const rows = (donationData ?? []) as DonationRow[]
  if (rows.length === 0) return []

  const ids = rows.map((row) => row.id)

  // RLS on donation_contacts and claims returns only the rows this user is allowed to read.
  const [contactsResult, claimsResult] = await Promise.all([
    supabase
      .from('donation_contacts')
      .select('donation_id, contact_name, contact_phone, contact_email')
      .in('donation_id', ids),
    supabase
      .from('claims')
      .select('donation_id, ngo_org, claimed_at, completed_at')
      .in('donation_id', ids),
  ])

  if (contactsResult.error) {
    throw new Error(friendlyDbError(contactsResult.error, 'Could not load contact details for your donations. Try again.'))
  }
  if (claimsResult.error) {
    throw new Error(friendlyDbError(claimsResult.error, 'Could not load claim details for your donations. Try again.'))
  }

  const contacts = new Map(
    ((contactsResult.data ?? []) as ContactRow[]).map((contact) => [contact.donation_id, contact]),
  )
  const claims = new Map(((claimsResult.data ?? []) as ClaimRow[]).map((claim) => [claim.donation_id, claim]))

  return rows.map((row) => mapDonation(row, contacts.get(row.id), claims.get(row.id)))
}

/** Load available donations for NGOs. Private contact rows are not fetched for listings. */
export async function fetchAvailableDonations(): Promise<Donation[]> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)

  const { data, error } = await supabase
    .from('donations')
    .select(LISTING_COLUMNS)
    .eq('status', 'available')
    .order('pickup_deadline', { ascending: true })

  if (error) {
    throw new Error(friendlyDbError(error, 'Could not load available donations. Try again.'))
  }

  type ListingRow = Omit<DonationRow, 'donor_id'>
  return ((data ?? []) as ListingRow[]).map((row) => mapDonation({ ...row, donor_id: '' }))
}

/** Load the signed-in NGO's claims with their donations and allowed contact rows. */
export async function fetchNgoClaims(userId: string): Promise<Donation[]> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)

  const { data: claimData, error: claimError } = await supabase
    .from('claims')
    .select('id, donation_id, ngo_id, ngo_org, claimed_at, completed_at')
    .eq('ngo_id', userId)
    .order('claimed_at', { ascending: false })

  if (claimError) {
    throw new Error(friendlyDbError(claimError, 'Could not load your claims. Try again.'))
  }

  const claims = (claimData ?? []) as NgoClaimRow[]
  if (claims.length === 0) return []

  const ids = claims.map((claim) => claim.donation_id)

  // RLS lets the claiming NGO read its claimed donations and their contact rows.
  const [donationsResult, contactsResult] = await Promise.all([
    supabase.from('donations').select(DONATION_COLUMNS).in('id', ids),
    supabase
      .from('donation_contacts')
      .select('donation_id, contact_name, contact_phone, contact_email')
      .in('donation_id', ids),
  ])

  if (donationsResult.error) {
    throw new Error(friendlyDbError(donationsResult.error, 'Could not load your claimed donations. Try again.'))
  }
  if (contactsResult.error) {
    throw new Error(friendlyDbError(contactsResult.error, 'Could not load contact details for your claims. Try again.'))
  }

  const donationsById = new Map(((donationsResult.data ?? []) as DonationRow[]).map((row) => [row.id, row]))
  const contacts = new Map(
    ((contactsResult.data ?? []) as ContactRow[]).map((contact) => [contact.donation_id, contact]),
  )

  const mapped: Donation[] = []
  for (const claim of claims) {
    const row = donationsById.get(claim.donation_id)
    if (!row) continue
    mapped.push(mapDonation(row, contacts.get(row.id), claim))
  }
  return mapped
}

/**
 * Claim an available donation as the signed-in NGO.
 * Only ngo_id and donation_id are sent. prepare_claim() fills ngo_org and times from the
 * profile and server, and log_claim_created() marks the donation claimed and writes activity.
 */
export async function claimDonation(donationId: string, ngoId: string): Promise<void> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)
  if (!ngoId) throw new Error('Sign in again to claim a donation.')

  const { error } = await supabase.from('claims').insert({
    donation_id: donationId,
    ngo_id: ngoId,
  })

  if (error) throw new Error(friendlyClaimError(error))
}

/**
 * Load the signed-in NGO's claims as Donation objects plus a donation_id → claim_id map.
 * This is the raw variant used by the NGO dashboard so the claim id can be passed to
 * completeClaim(). The Donation array is the same shape returned by fetchNgoClaims().
 */
export interface NgoClaimsResult {
  donations: Donation[]
  byId: Map<string, string>
}

export async function fetchNgoClaimsRaw(userId: string): Promise<NgoClaimsResult> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)

  const { data: claimData, error: claimError } = await supabase
    .from('claims')
    .select('id, donation_id, ngo_id, ngo_org, claimed_at, completed_at')
    .eq('ngo_id', userId)
    .order('claimed_at', { ascending: false })

  if (claimError) {
    throw new Error(friendlyDbError(claimError, 'Could not load your claims. Try again.'))
  }

  const claims = (claimData ?? []) as NgoClaimRow[]
  if (claims.length === 0) return { donations: [], byId: new Map() }

  const byId = new Map(claims.map((claim) => [claim.donation_id, claim.id]))

  const ids = claims.map((claim) => claim.donation_id)

  const [donationsResult, contactsResult] = await Promise.all([
    supabase.from('donations').select(DONATION_COLUMNS).in('id', ids),
    supabase
      .from('donation_contacts')
      .select('donation_id, contact_name, contact_phone, contact_email')
      .in('donation_id', ids),
  ])

  if (donationsResult.error) {
    throw new Error(friendlyDbError(donationsResult.error, 'Could not load your claimed donations. Try again.'))
  }
  if (contactsResult.error) {
    throw new Error(friendlyDbError(contactsResult.error, 'Could not load contact details for your claims. Try again.'))
  }

  const donationsById = new Map(((donationsResult.data ?? []) as DonationRow[]).map((row) => [row.id, row]))
  const contacts = new Map(
    ((contactsResult.data ?? []) as ContactRow[]).map((contact) => [contact.donation_id, contact]),
  )

  const mapped: Donation[] = []
  for (const claim of claims) {
    const row = donationsById.get(claim.donation_id)
    if (!row) continue
    mapped.push(mapDonation(row, contacts.get(row.id), claim))
  }

  return { donations: mapped, byId }
}

/**
 * Mark a claim as collected (real collection confirmation).
 * Only the claiming NGO, authenticated via the anon client, can complete its own claim.
 * The database enforces identity by ngo_id, rejects already-completed claims, and
 * refuses to complete donations that are not currently claimed.
 */
export async function completeClaim(claimId: string): Promise<void> {
  if (!isSupabaseConfigured) throw new Error(NOT_CONFIGURED_MESSAGE)
  if (!claimId) throw new Error('Sign in again to complete a claim.')

  const { data, error } = await supabase.rpc('complete_claim', { claim_id: claimId })

  if (error || !data) {
    const message = (error?.message ?? '').toLowerCase()
    // Idempotent: if the claim is already completed, treat it as success and do nothing.
    if (message.includes('already been completed')) {
      return
    }
    throw new Error(friendlyCompleteError(error))
  }
}
