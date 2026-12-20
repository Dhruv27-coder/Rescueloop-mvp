import type { DemoUser, Role } from '../types'
import { DEMO_ACCOUNTS, ROLE_META } from './roles'

export interface StoredUser extends DemoUser {
  joinedAt: string
}

const USERS_KEY = 'rescueloop_demo_users_v1'

export function readStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : []
  } catch {
    return []
  }
}

export function writeStoredUsers(users: StoredUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // Storage can be full or blocked. The demo still works for this session.
  }
}

export function upsertStoredUser(user: StoredUser): void {
  const users = readStoredUsers()
  const index = users.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase())
  if (index >= 0) users[index] = user
  else users.push(user)
  writeStoredUsers(users)
}

function titleCase(value: string): string {
  return value
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function defaultOrganization(role: Role): string {
  if (role === 'donor') return 'Independent Donor'
  if (role === 'ngo') return 'Partner NGO'
  return 'RescueLoop'
}

/** Build a demo user for login. No password or backend check happens in demo mode. */
export function buildLoginUser(email: string, role: Role): StoredUser {
  const cleanEmail = email.trim().toLowerCase()
  const stored = readStoredUsers().find((u) => u.email.toLowerCase() === cleanEmail)
  if (stored) {
    const updated: StoredUser = { ...stored, role }
    upsertStoredUser(updated)
    return updated
  }

  const demo = DEMO_ACCOUNTS.find((account) => account.email === cleanEmail)
  const user: StoredUser = {
    id: `local-${crypto.randomUUID()}`,
    name: demo?.name ?? titleCase(cleanEmail.split('@')[0] ?? 'Demo User'),
    organization: demo?.organization ?? defaultOrganization(role),
    email: cleanEmail,
    role,
    joinedAt: new Date().toISOString(),
  }
  upsertStoredUser(user)
  return user
}

export function createRegisteredUser(input: {
  name: string
  organization: string
  email: string
  role: Role
}): StoredUser {
  const user: StoredUser = {
    id: `local-${crypto.randomUUID()}`,
    name: input.name.trim(),
    organization: input.organization.trim() || defaultOrganization(input.role),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    joinedAt: new Date().toISOString(),
  }
  upsertStoredUser(user)
  return user
}

export function roleLabel(role: Role): string {
  return ROLE_META[role].label
}
