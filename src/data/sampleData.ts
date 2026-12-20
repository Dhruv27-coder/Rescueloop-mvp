import type { Donation, DonationCategory } from '../types'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

function iso(offsetMs: number): string {
  return new Date(Date.now() + offsetMs).toISOString()
}

export const DEMO_DONOR_EMAIL = 'donor@rescueloop.demo'
export const DEMO_NGO_ORG = 'Hope Foundation'

/** Seeded demo donations. Deadlines are relative to "now" so the demo stays fresh. */
export function createSampleDonations(): Donation[] {
  return [
    {
      id: 'sample-1',
      foodName: 'Vegetable Pulao',
      category: 'Cooked Meal',
      quantity: 100,
      unit: 'plates',
      description:
        'Fresh vegetable pulao prepared for our college fest. Kept in covered food-grade trays and never served. Ready for pickup from the main canteen.',
      pickupLocation: 'Spice Route Restaurant, 14 MG Road, Pune',
      pickupDeadline: iso(5 * HOUR),
      contactName: 'Aarav Mehta',
      contactPhone: '+91 98200 11223',
      contactEmail: DEMO_DONOR_EMAIL,
      status: 'available',
      donorOrg: 'Spice Route Restaurant',
      createdAt: iso(-2 * HOUR),
      source: 'sample',
    },
    {
      id: 'sample-2',
      foodName: 'Assorted Breads & Buns',
      category: 'Bakery',
      quantity: 36,
      unit: 'packs',
      description:
        'Unsold bread loaves, pav buns and multigrain rolls from today’s baking. Packed in clean paper bags.',
      pickupLocation: 'Crust & Co. Bakery, 7 Station Road, Pune',
      pickupDeadline: iso(8 * HOUR),
      contactName: 'Neha Kulkarni',
      contactPhone: '+91 98200 44556',
      contactEmail: 'bakery@rescueloop.demo',
      status: 'available',
      donorOrg: 'Crust & Co. Bakery',
      createdAt: iso(-3 * HOUR),
      source: 'sample',
    },
    {
      id: 'sample-3',
      foodName: 'Fresh Fruit Boxes',
      category: 'Produce',
      quantity: 25,
      unit: 'kg',
      description:
        'Bananas, apples and seasonal oranges from a banquet fruit counter. Ripe and ready to eat.',
      pickupLocation: 'Sunrise Banquet Hall, Baner Road, Pune',
      pickupDeadline: iso(10 * HOUR),
      contactName: 'Rohit Deshmukh',
      contactPhone: '+91 98200 77889',
      contactEmail: 'events@sunrisebanquet.demo',
      status: 'available',
      donorOrg: 'Sunrise Banquet Hall',
      createdAt: iso(-4 * HOUR),
      source: 'sample',
    },
    {
      id: 'sample-4',
      foodName: 'Paneer Butter Masala',
      category: 'Cooked Meal',
      quantity: 60,
      unit: 'servings',
      description:
        'Rich paneer butter masala cooked for a corporate lunch. Stored in sealed steel containers. Please bring your own vessels.',
      pickupLocation: 'Spice Route Restaurant, 14 MG Road, Pune',
      pickupDeadline: iso(3 * HOUR),
      contactName: 'Aarav Mehta',
      contactPhone: '+91 98200 11223',
      contactEmail: DEMO_DONOR_EMAIL,
      status: 'claimed',
      donorOrg: 'Spice Route Restaurant',
      createdAt: iso(-5 * HOUR),
      claimedBy: 'Hope Foundation',
      claimedAt: iso(-1 * HOUR),
      source: 'sample',
    },
    {
      id: 'sample-5',
      foodName: 'Packaged Biscuits & Snacks',
      category: 'Packaged',
      quantity: 120,
      unit: 'packs',
      description:
        'Sealed packets of biscuits, namkeen and chips left from a college sponsorship drive. Well within expiry date.',
      pickupLocation: 'City College Canteen, Shivaji Nagar, Pune',
      pickupDeadline: iso(26 * HOUR),
      contactName: 'Meera Joshi',
      contactPhone: '+91 98200 33445',
      contactEmail: 'canteen@citycollege.demo',
      status: 'available',
      donorOrg: 'City College Canteen',
      createdAt: iso(-6 * HOUR),
      source: 'sample',
    },
    {
      id: 'sample-6',
      foodName: 'Toned Milk Cartons',
      category: 'Dairy',
      quantity: 40,
      unit: 'litres',
      description:
        'Unopened tetra packs of toned milk from our breakfast buffet. Stored in a cold room.',
      pickupLocation: 'Green Valley Hotel, Koregaon Park, Pune',
      pickupDeadline: iso(6 * HOUR),
      contactName: 'Imran Shaikh',
      contactPhone: '+91 98200 66778',
      contactEmail: 'kitchen@greenvalley.demo',
      status: 'available',
      donorOrg: 'Green Valley Hotel',
      createdAt: iso(-7 * HOUR),
      source: 'sample',
    },
    {
      id: 'sample-7',
      foodName: 'Veg Sandwiches',
      category: 'Cooked Meal',
      quantity: 80,
      unit: 'plates',
      description:
        'Fresh vegetable sandwiches prepared for an office meetup. Collected by Annapurna Trust the same evening.',
      pickupLocation: 'Spice Route Restaurant, 14 MG Road, Pune',
      pickupDeadline: iso(-1 * DAY),
      contactName: 'Aarav Mehta',
      contactPhone: '+91 98200 11223',
      contactEmail: DEMO_DONOR_EMAIL,
      status: 'completed',
      donorOrg: 'Spice Route Restaurant',
      createdAt: iso(-2 * DAY),
      claimedBy: 'Annapurna Trust',
      claimedAt: iso(-1.8 * DAY),
      completedAt: iso(-1.5 * DAY),
      source: 'sample',
    },
    {
      id: 'sample-8',
      foodName: 'Fruit Juice Bottles',
      category: 'Beverages',
      quantity: 50,
      unit: 'pieces',
      description: 'Chilled mixed fruit juice bottles from a conference. Unopened and within expiry.',
      pickupLocation: 'Green Valley Hotel, Koregaon Park, Pune',
      pickupDeadline: iso(-2 * DAY),
      contactName: 'Imran Shaikh',
      contactPhone: '+91 98200 66778',
      contactEmail: 'kitchen@greenvalley.demo',
      status: 'completed',
      donorOrg: 'Green Valley Hotel',
      createdAt: iso(-3 * DAY),
      claimedBy: 'Hope Foundation',
      claimedAt: iso(-2.6 * DAY),
      completedAt: iso(-2.2 * DAY),
      source: 'sample',
    },
    {
      id: 'sample-9',
      foodName: 'Dal Khichdi',
      category: 'Cooked Meal',
      quantity: 45,
      unit: 'meals',
      description: 'Hot dal khichdi from the college canteen dinner service. Packed in sealed containers.',
      pickupLocation: 'City College Canteen, Shivaji Nagar, Pune',
      pickupDeadline: iso(-3 * DAY),
      contactName: 'Meera Joshi',
      contactPhone: '+91 98200 33445',
      contactEmail: 'canteen@citycollege.demo',
      status: 'completed',
      donorOrg: 'City College Canteen',
      createdAt: iso(-4 * DAY),
      claimedBy: 'Annapurna Trust',
      claimedAt: iso(-3.6 * DAY),
      completedAt: iso(-3.2 * DAY),
      source: 'sample',
    },
    {
      id: 'sample-10',
      foodName: 'Whole Wheat Bread',
      category: 'Bakery',
      quantity: 20,
      unit: 'packs',
      description: 'Fresh whole wheat bread packs from the evening batch. Claimed for a night shelter.',
      pickupLocation: 'Crust & Co. Bakery, 7 Station Road, Pune',
      pickupDeadline: iso(4 * HOUR),
      contactName: 'Neha Kulkarni',
      contactPhone: '+91 98200 44556',
      contactEmail: 'bakery@rescueloop.demo',
      status: 'claimed',
      donorOrg: 'Crust & Co. Bakery',
      createdAt: iso(-8 * HOUR),
      claimedBy: 'Hope Foundation',
      claimedAt: iso(-2 * HOUR),
      source: 'sample',
    },
  ]
}

/** Copy the demo donor's sample donations to a newly registered donor account. */
export function createSampleDonationsForDonor(donor: { name: string; organization: string; email: string }): Donation[] {
  return createSampleDonations()
    .filter((d) => d.donorOrg === 'Spice Route Restaurant')
    .map((d) => ({
      ...d,
      id: `local-${crypto.randomUUID()}`,
      donorOrg: donor.organization,
      source: 'local' as const,
    }))
}

export interface SampleUser {
  id: string
  name: string
  organization: string
  email: string
  role: 'donor' | 'ngo' | 'admin'
  joined: string
}

export function createSampleUsers(): SampleUser[] {
  return [
    { id: 'u1', name: 'Aarav Mehta', organization: 'Spice Route Restaurant', email: DEMO_DONOR_EMAIL, role: 'donor', joined: iso(-42 * DAY) },
    { id: 'u2', name: 'Neha Kulkarni', organization: 'Crust & Co. Bakery', email: 'bakery@rescueloop.demo', role: 'donor', joined: iso(-35 * DAY) },
    { id: 'u3', name: 'Meera Joshi', organization: 'City College Canteen', email: 'canteen@citycollege.demo', role: 'donor', joined: iso(-28 * DAY) },
    { id: 'u4', name: 'Imran Shaikh', organization: 'Green Valley Hotel', email: 'kitchen@greenvalley.demo', role: 'donor', joined: iso(-21 * DAY) },
    { id: 'u5', name: 'Priya Sharma', organization: 'Hope Foundation', email: 'ngo@rescueloop.demo', role: 'ngo', joined: iso(-30 * DAY) },
    { id: 'u6', name: 'Anil Verma', organization: 'Annapurna Trust', email: 'annapurna@rescueloop.demo', role: 'ngo', joined: iso(-24 * DAY) },
    { id: 'u7', name: 'Kabir Rao', organization: 'RescueLoop', email: 'admin@rescueloop.demo', role: 'admin', joined: iso(-45 * DAY) },
  ]
}

/** Illustrative impact figures. These are sample values, not real impact. */
export const SAMPLE_IMPACT = {
  mealsRescued: 12480,
  successfulDonations: 1284,
  activeDonations: 46,
  participatingNgos: 38,
  collectionRate: 96,
}

export interface DailyDonationPoint {
  day: string
  donations: number
}

export function createSampleDailyDonations(): DailyDonationPoint[] {
  const values = [14, 18, 16, 22, 19, 25, 21, 28, 24, 30, 27, 33, 29, 36]
  const today = new Date()
  return values.map((donations, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (values.length - 1 - index))
    return {
      day: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      donations,
    }
  })
}

export interface CategoryPoint {
  name: DonationCategory
  value: number
}

export const SAMPLE_CATEGORY_SPLIT: CategoryPoint[] = [
  { name: 'Cooked Meal', value: 42 },
  { name: 'Bakery', value: 18 },
  { name: 'Produce', value: 15 },
  { name: 'Packaged', value: 10 },
  { name: 'Dairy', value: 9 },
  { name: 'Beverages', value: 6 },
]

export interface CollectionPoint {
  week: string
  listed: number
  collected: number
}

export const SAMPLE_COLLECTIONS: CollectionPoint[] = [
  { week: 'Wk 1', listed: 96, collected: 84 },
  { week: 'Wk 2', listed: 112, collected: 101 },
  { week: 'Wk 3', listed: 105, collected: 92 },
  { week: 'Wk 4', listed: 128, collected: 118 },
  { week: 'Wk 5', listed: 134, collected: 121 },
  { week: 'Wk 6', listed: 142, collected: 131 },
  { week: 'Wk 7', listed: 151, collected: 139 },
  { week: 'Wk 8', listed: 164, collected: 152 },
]
