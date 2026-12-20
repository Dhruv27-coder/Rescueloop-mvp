import type { Role } from '../types'

export interface RoleMeta {
  label: string
  short: string
  description: string
  home: string
}

export const ROLE_META: Record<Role, RoleMeta> = {
  donor: {
    label: 'Food Donor',
    short: 'Donor',
    description: 'Restaurants, hotels, canteens and event organizers with surplus food.',
    home: '/donor',
  },
  ngo: {
    label: 'NGO / Receiver',
    short: 'NGO',
    description: 'NGOs and volunteer teams that collect and distribute surplus food.',
    home: '/ngo',
  },
  admin: {
    label: 'Administrator',
    short: 'Admin',
    description: 'Platform oversight: users, donations and recent activity.',
    home: '/admin',
  },
}

export const ROLES: Role[] = ['donor', 'ngo', 'admin']

export interface DemoAccount {
  role: Role
  name: string
  organization: string
  email: string
  password: string
}

export const DEMO_PASSWORD = 'demo1234'

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'donor',
    name: 'Aarav Mehta',
    organization: 'Spice Route Restaurant',
    email: 'donor@rescueloop.demo',
    password: DEMO_PASSWORD,
  },
  {
    role: 'ngo',
    name: 'Priya Sharma',
    organization: 'Hope Foundation',
    email: 'ngo@rescueloop.demo',
    password: DEMO_PASSWORD,
  },
  {
    role: 'admin',
    name: 'Kabir Rao',
    organization: 'RescueLoop',
    email: 'admin@rescueloop.demo',
    password: DEMO_PASSWORD,
  },
]

export function homeForRole(role: Role): string {
  return ROLE_META[role].home
}

/** True when a signed-in role may open this path. Used to ignore stale redirect targets after a role switch. */
export function isPathAllowedForRole(role: Role, path: string): boolean {
  if (path === '/impact') return true
  const home = homeForRole(role)
  return path === home || path.startsWith(`${home}/`)
}
