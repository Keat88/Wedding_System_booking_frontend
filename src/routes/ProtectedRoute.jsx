import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LoadingState } from '../components/common/ui'
import { useAuth } from '../context/useAuth'

export default function ProtectedRoute({ allowedRoles }) {
  const { t } = useTranslation()
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingState label={t('common.loading.checkingAccess')} className="min-h-screen" />

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'CUSTOMER' ? '/customer' : '/admin'
    return <Navigate to={fallback} replace />
  }

  return <Outlet />
}
