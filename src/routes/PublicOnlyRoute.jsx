import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PublicOnlyRoute({ children }) { //it makes sure a signed-in user can never actually see the login/signup pages
  const { user, loading } = useAuth()

  if (loading) return <p className="empty-state">reading the book…</p>
  if (user) return <Navigate to="/" replace />

  return children
}