import { Apple, Croissant, CupSoda, Milk, Package, Shapes, UtensilsCrossed } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { DonationCategory, DonationStatus, DonationUnit } from '../types'

export const CATEGORIES: DonationCategory[] = [
  'Cooked Meal',
  'Bakery',
  'Produce',
  'Dairy',
  'Packaged',
  'Beverages',
  'Other',
]

export const UNITS: DonationUnit[] = [
  'plates',
  'meals',
  'servings',
  'kg',
  'boxes',
  'packs',
  'litres',
  'pieces',
]

export interface CategoryMeta {
  icon: LucideIcon
  /** Solid color used in charts. */
  color: string
  soft: string
  text: string
}

export const CATEGORY_META: Record<DonationCategory, CategoryMeta> = {
  'Cooked Meal': { icon: UtensilsCrossed, color: '#1c4738', soft: 'bg-forest-100', text: 'text-forest-800' },
  Bakery: { icon: Croissant, color: '#d9a441', soft: 'bg-amber-100', text: 'text-amber-800' },
  Produce: { icon: Apple, color: '#7cb342', soft: 'bg-lime-100', text: 'text-lime-800' },
  Dairy: { icon: Milk, color: '#5b9bd5', soft: 'bg-sky-100', text: 'text-sky-800' },
  Packaged: { icon: Package, color: '#8d7b68', soft: 'bg-stone-200', text: 'text-stone-700' },
  Beverages: { icon: CupSoda, color: '#3fa7a3', soft: 'bg-teal-100', text: 'text-teal-800' },
  Other: { icon: Shapes, color: '#9aa8a0', soft: 'bg-slate-100', text: 'text-slate-700' },
}

export interface StatusMeta {
  label: string
  className: string
  dot: string
}

export const STATUS_META: Record<DonationStatus, StatusMeta> = {
  available: {
    label: 'Available',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    dot: 'bg-emerald-500',
  },
  claimed: {
    label: 'Claimed',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    dot: 'bg-amber-500',
  },
  completed: {
    label: 'Completed',
    className: 'bg-forest-50 text-forest-700 ring-forest-600/15',
    dot: 'bg-forest-600',
  },
}
