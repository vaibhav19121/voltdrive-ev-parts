import type { User } from '@/features/auth/types/auth.types'
import { readStore as read, writeStore as write } from './storage'

/**
 * Tiny in-browser "database" for MSW. Users persist in localStorage so newly
 * registered accounts survive a reload. Passwords are stored in plain text
 * because this is fake data that never leaves the browser — never do this on a server.
 */
export interface MockUserRecord extends User {
  password: string
  status: 'active' | 'inactive'
  lastLoginAt?: string
}

const USERS_KEY = 'ev-mock:users:v2'
const SESSION_KEY = 'ev-mock:refresh-session'

const seedUsers: MockUserRecord[] = [
  {
    id: 'usr_customer',
    name: 'Priya Sharma',
    email: 'customer@voltdrive.dev',
    phone: '+91 98200 11111',
    role: 'customer',
    status: 'active',
    password: 'Password@123',
    createdAt: '2026-01-14T10:00:00.000Z',
  },
  {
    id: 'usr_admin',
    name: 'Arjun Mehta',
    email: 'admin@voltdrive.dev',
    role: 'admin',
    status: 'active',
    password: 'Password@123',
    createdAt: '2025-09-02T10:00:00.000Z',
  },
  {
    id: 'usr_staff',
    name: 'Kavya Iyer',
    email: 'service@voltdrive.dev',
    role: 'service_staff',
    status: 'active',
    password: 'Password@123',
    createdAt: '2025-11-20T10:00:00.000Z',
  },
  {
    id: 'usr_analyst',
    name: 'Rohan Das',
    email: 'analyst@voltdrive.dev',
    role: 'analyst',
    status: 'active',
    password: 'Password@123',
    createdAt: '2025-12-05T10:00:00.000Z',
  },
]


const extraCustomerNames = [
  'Ananya Rao', 'Vikram Singh', 'Meera Nair', 'Aditya Kulkarni', 'Sneha Patel', 'Rahul Verma', 'Ishita Bose',
  'Karan Malhotra', 'Divya Menon', 'Nikhil Joshi', 'Pooja Reddy', 'Siddharth Jain', 'Tanvi Kapoor', 'Arjun Pillai',
]

const extraCustomers: MockUserRecord[] = extraCustomerNames.map((name, i) => ({
  id: `usr_c${String(i + 1).padStart(2, '0')}`,
  name,
  email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
  phone: `+91 98${String(110 + i)} ${String(40000 + i * 137)}`,
  role: 'customer',
  // Two deactivated accounts so the admin status filter has something to show.
  status: i === 4 || i === 11 ? 'inactive' : 'active',
  password: 'Password@123',
  createdAt: new Date(Date.UTC(2025, 6 + (i % 12), 3 + i)).toISOString(),
}))

let users: MockUserRecord[] = read(USERS_KEY, [...seedUsers, ...extraCustomers])

/** Access tokens are in memory, mirroring the real app where they vanish on reload. */
const accessTokens = new Map<string, string>()

export function toPublicUser(record: MockUserRecord): User {
  const { password: _password, status: _status, lastLoginAt: _lastLogin, ...user } = record
  return user
}

export const db = {
  users: {
    findByEmail: (email: string) => users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
    findById: (id: string) => users.find((u) => u.id === id),
    all: () => users,
    update: (id: string, changes: Partial<Pick<MockUserRecord, 'name' | 'phone' | 'role' | 'status' | 'lastLoginAt'>>) => {
      users = users.map((u) => (u.id === id ? { ...u, ...changes } : u))
      write(USERS_KEY, users)
      return users.find((u) => u.id === id)
    },
    create: (data: Omit<MockUserRecord, 'id' | 'createdAt' | 'role' | 'status'>) => {
      const record: MockUserRecord = {
        ...data,
        id: `usr_${crypto.randomUUID().slice(0, 8)}`,
        role: 'customer',
        status: 'active',
        createdAt: new Date().toISOString(),
      }
      users = [...users, record]
      write(USERS_KEY, users)
      return record
    },
    /**
     * Mirrors a user signed in through the real backend, so features that are still
     * mocked can serve them. Keyed by the backend's user id; name and role follow the token.
     */
    mirrorExternal: (data: Pick<MockUserRecord, 'id' | 'email' | 'name' | 'role'>) => {
      const existing = users.find((u) => u.id === data.id)
      if (existing && existing.name === data.name && existing.role === data.role) return existing
      const record: MockUserRecord = existing
        ? { ...existing, ...data }
        : { ...data, password: '', status: 'active', createdAt: new Date().toISOString() }
      users = existing ? users.map((u) => (u.id === data.id ? record : u)) : [...users, record]
      write(USERS_KEY, users)
      return record
    },
  },
  tokens: {
    issue: (userId: string) => {
      const token = `mock_${crypto.randomUUID()}`
      accessTokens.set(token, userId)
      return token
    },
    resolve: (token: string | undefined) => (token ? accessTokens.get(token) : undefined),
    revoke: (token: string | undefined) => {
      if (token) accessTokens.delete(token)
    },
  },
  /** Simulates the backend's HttpOnly refresh-token cookie. */
  refreshSession: {
    get: () => read<string | null>(SESSION_KEY, null),
    set: (userId: string | null) => write(SESSION_KEY, userId),
  },
}
