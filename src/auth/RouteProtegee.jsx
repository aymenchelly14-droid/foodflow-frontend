import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'

export default function RouteProtegee({ roles, children }) {
  const { session } = useAuth()

  if (!session) return <Navigate to="/connexion" replace />
  if (roles && !roles.includes(session.role)) return <Navigate to="/" replace />

  return children
}