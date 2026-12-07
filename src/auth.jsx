import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

// Accounts are kept in this browser's storage.
// Passwords are never stored as text: only a salted PBKDF2 hash is kept.

const USERS_KEY = 'ie_users'

// Shared team account: works on every device without signing up.
// Only the salted hash of the password is stored here, never the password itself.
// To change the password, ask for a new salt + hash to be generated.
const BUILT_IN_USERS = [
  {
    name: 'Indus Explorer Team',
    email: 'exploreindus@gmail.com',
    salt: '6b3e49f5267f491b6abdc9fa3e42d111',
    hash: 'a84be217a80f00ced3821fc968567c2d997fc89e0e9e89d2897dc5f33fe67e2c',
  },
]

function allUsers() {
  return [...BUILT_IN_USERS, ...load(USERS_KEY, [])]
}
const SESSION_KEY = 'ie_session'

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage blocked: the session still works until the tab closes */
  }
}

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

async function hashPassword(password, saltHex) {
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256)
  return toHex(bits)
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => load(SESSION_KEY, null))

  useEffect(() => save(SESSION_KEY, user), [user])

  async function signup({ name, email, password }) {
    email = email.trim().toLowerCase()
    const users = load(USERS_KEY, [])
    if (allUsers().some((u) => u.email === email)) {
      throw new Error('An account with this email already exists. Please log in.')
    }
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
    const hash = await hashPassword(password, salt)
    users.push({ name: name.trim(), email, salt, hash, createdAt: new Date().toISOString() })
    save(USERS_KEY, users)
    setUser({ name: name.trim(), email })
  }

  async function login({ email, password }) {
    email = email.trim().toLowerCase()
    const found = allUsers().find((u) => u.email === email)
    if (!found || (await hashPassword(password, found.salt)) !== found.hash) {
      throw new Error('Incorrect email or password.')
    }
    setUser({ name: found.name, email: found.email })
  }

  function logout() {
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, signup, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

// Wrap a page with this to make it require login
export function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname, reason: 'planner' }} />
  return children
}