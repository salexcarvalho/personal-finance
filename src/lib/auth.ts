import type { User, AuthState } from './types'

const AUTH_STORAGE_KEY = 'auth_state'
const TOKEN_EXPIRY_HOURS = 24

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData extends LoginCredentials {
  name: string
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthState> {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const users = await getUsersFromStorage()
    const user = users.find(
      (u) => u.email === credentials.email && u.password === credentials.password
    )

    if (!user) {
      throw new Error('Invalid email or password')
    }

    const token = generateToken()
    const authState: AuthState = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
      isAuthenticated: true,
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState))
    return authState
  },

  async register(data: RegisterData): Promise<AuthState> {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const users = await getUsersFromStorage()
    
    if (users.find((u) => u.email === data.email)) {
      throw new Error('Email already registered')
    }

    const newUser = {
      id: `user_${Date.now()}`,
      email: data.email,
      password: data.password,
      name: data.name,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.name)}`,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    localStorage.setItem('users', JSON.stringify(users))

    const token = generateToken()
    const authState: AuthState = {
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        avatarUrl: newUser.avatarUrl,
        createdAt: newUser.createdAt,
      },
      token,
      isAuthenticated: true,
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState))
    return authState
  },

  logout(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  },

  getAuthState(): AuthState | null {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!stored) return null

    try {
      const authState = JSON.parse(stored) as AuthState
      if (isTokenExpired(authState.token)) {
        this.logout()
        return null
      }
      return authState
    } catch {
      return null
    }
  },

  isAuthenticated(): boolean {
    return this.getAuthState() !== null
  },
}

async function getUsersFromStorage(): Promise<
  Array<{ id: string; email: string; password: string; name: string; avatarUrl: string; createdAt: string }>
> {
  const stored = localStorage.getItem('users')
  if (!stored) return []
  try {
    return JSON.parse(stored)
  } catch {
    return []
  }
}

function generateToken(): string {
  const payload = {
    exp: Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000,
    iat: Date.now(),
  }
  return btoa(JSON.stringify(payload))
}

function isTokenExpired(token: string | null): boolean {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token))
    return Date.now() > payload.exp
  } catch {
    return true
  }
}
