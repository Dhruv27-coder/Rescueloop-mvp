import type { DonationUnit } from '../types'
import { isSupabaseConfigured, supabase } from './supabase'

export interface ImpactSummary {
  total_donations: number
  available_donations: number
  claimed_donations: number
  completed_donations: number
  completed_quantity_by_unit: Partial<Record<DonationUnit, number>>
  participating_ngos: number
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toCount(value: unknown): number {
  const numberValue = typeof value === 'string' ? Number(value) : value
  return typeof numberValue === 'number' && Number.isFinite(numberValue) ? numberValue : 0
}

function toQuantityByUnit(value: unknown): Partial<Record<DonationUnit, number>> {
  let source = value
  if (typeof source === 'string') {
    try {
      source = JSON.parse(source)
    } catch {
      return {}
    }
  }
  if (!isRecord(source)) return {}

  const result: Partial<Record<DonationUnit, number>> = {}
  for (const [unit, quantity] of Object.entries(source)) {
    const count = toCount(quantity)
    if (count > 0) result[unit as DonationUnit] = count
  }
  return result
}

function pick(record: UnknownRecord, ...keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key]
  }
  return undefined
}

/**
 * Normalize the impact_summary RPC payload.
 * PostgREST can return a JSON object, an array with one row, or a JSON string.
 */
function normalizeImpactSummary(payload: unknown): ImpactSummary | null {
  let value = payload
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  if (Array.isArray(value)) value = value[0]
  if (!isRecord(value)) return null
  if (Object.keys(value).length === 0) return null

  return {
    total_donations: toCount(pick(value, 'total_donations', 'totalDonations')),
    available_donations: toCount(pick(value, 'available_donations', 'availableDonations')),
    claimed_donations: toCount(pick(value, 'claimed_donations', 'claimedDonations')),
    completed_donations: toCount(pick(value, 'completed_donations', 'completedDonations')),
    completed_quantity_by_unit: toQuantityByUnit(
      pick(value, 'completed_quantity_by_unit', 'completedQuantityByUnit'),
    ),
    participating_ngos: toCount(pick(value, 'participating_ngos', 'participatingNgos')),
  }
}

export async function fetchImpactSummary(): Promise<ImpactSummary> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')

  const { data, error } = await supabase.rpc('impact_summary')

  if (error) throw error

  const summary = normalizeImpactSummary(data)
  if (!summary) throw new Error('Could not load live impact statistics')

  return summary
}
