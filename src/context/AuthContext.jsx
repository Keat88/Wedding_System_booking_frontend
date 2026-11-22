import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import AuthStatusOverlay from '../components/auth/AuthStatusOverlay'
import authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { t } = useTranslation()
  const [user, setUser] = useState(() => authService.currentUser())
  const [loading, setLoading] = useState(false)
  const [authStatus, setAuthStatus] = useState(null)

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      toast.error(t('messages.error.unauthorized'))
    }
    window.addEventListener('everafter:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('everafter:unauthorized', handleUnauthorized)
  }, [t])

  const login = useCallback(async (credentials) => {
    setLoading(true)
    try {
      const data = await authService.login(credentials)
      setUser(data.user)
      toast.success(t('customer.overview.greeting', { firstName: data.user.name.split(' ')[0] }))
      return data
    } finally {
      setLoading(false)
    }
  }, [t])

  const register = useCallback(async (payload) => {
    setLoading(true)
    try {
      const data = await authService.register(payload)
      setUser(data.user)
      toast.success(t('messages.auth.accountCreated'))
      return data
    } finally {
      setLoading(false)
    }
  }, [t])

  const logout = useCallback(async () => {
    setAuthStatus('loading')
    try {
      await authService.logout()
      setUser(null)
      setAuthStatus('success')
      toast.success(t('common.logout'))
      setTimeout(() => setAuthStatus(null), 800)
    } catch (error) {
      setAuthStatus('error')
      toast.error(error.message || t('messages.auth.signInFailed'))
      setTimeout(() => setAuthStatus(null), 1500)
    }
  }, [t])

  const refreshUser = useCallback(async () => {
    try {
      const profile = await authService.me()
      setUser(profile)
      return profile
    } catch {
      return null
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      authStatus,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'ADMIN' || user?.role === 'STAFF',
      isCustomer: user?.role === 'CUSTOMER',
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, authStatus, login, register, logout, refreshUser],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      {authStatus ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-overlay/40 p-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-sm rounded-sm border border-border bg-surface p-8 shadow-card">
            <AuthStatusOverlay status={authStatus} title={t(`auth.logout.${authStatus}`)} />
          </div>
        </div>
      ) : null}
    </AuthContext.Provider>
  )
}

export default AuthContext
