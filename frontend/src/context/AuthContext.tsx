import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ApiError, clearToken, getMe, setToken, type Client } from '../api/client'

interface AuthContextValue {
  client: Client | null
  loading: boolean
  refresh: () => Promise<void>
  loginWithToken: (token: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<Client | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setClient(null)
      setLoading(false)
      return
    }
    try {
      const me = await getMe()
      setClient(me)
    } catch (err) {
      if (err instanceof ApiError && err.kind === 'unauthorized') {
        clearToken()
        setClient(null)
      }
      // network/server errors: keep whatever client state we had, don't force logout
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const loginWithToken = useCallback(
    async (token: string) => {
      setToken(token)
      await refresh()
    },
    [refresh],
  )

  const logout = useCallback(() => {
    clearToken()
    setClient(null)
  }, [])

  return (
    <AuthContext.Provider value={{ client, loading, refresh, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
