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

export async function fetchImpactSummary(): Promise<ImpactSummary> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')

  const { data, error } = await supabase.rpc('impact_summary')

  if (error) throw error
  if (!data) throw new Error('Could not load live impact statistics')

  return data as ImpactSummary
}