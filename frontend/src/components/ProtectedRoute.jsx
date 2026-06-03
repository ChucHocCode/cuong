import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user.role === 'CUSTOMER') {
    const path = location.pathname
    if (!path.startsWith('/customer') && path !== '/profile') {
      return <Navigate to="/customer/dashboard" replace />
    }
  }

  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/staff/dashboard" replace />
  }

  return children
}
