export type Role = 'donor' | 'ngo' | 'admin'

export type DonationStatus = 'available' | 'claimed' | 'completed'

export type DonationCategory =
  | 'Cooked Meal'
  | 'Bakery'
  | 'Produce'
  | 'Dairy'
  | 'Packaged'
  | 'Beverages'
  | 'Other'

export type DonationUnit =
  | 'plates'
  | 'meals'
  | 'servings'
  | 'kg'
  | 'boxes'
  | 'packs'
  | 'litres'
  | 'pieces'

export interface Donation {
  id: string
  foodName: string
  category: DonationCategory
  quantity: number
  unit: DonationUnit
  description: string
  image?: string
  pickupLocation: string
  pickupDeadline: string
  contactName: string
  contactPhone: string
  contactEmail: string
  status: DonationStatus
  donorOrg: string
  createdAt: string
  claimedBy?: string
  claimedAt?: string
  completedAt?: string
  /** "sample" = seeded demo record. "local" = created in this browser. "database" = saved in Supabase. */
  source: 'sample' | 'local' | 'database'
}

export interface NewDonationInput {
  foodName: string
  category: DonationCategory
  quantity: number
  unit: DonationUnit
  description: string
  image?: string
  pickupLocation: string
  pickupDeadline: string
  contactName: string
  contactPhone: string
  contactEmail: string
}

export interface DemoUser {
  id: string
  name: string
  organization: string
  email: string
  role: Role
}

export interface ActivityItem {
  id: string
  type: 'created' | 'claimed' | 'completed'
  title: string
  detail: string
  timestamp: string
  source: 'sample' | 'local' | 'database'
}
