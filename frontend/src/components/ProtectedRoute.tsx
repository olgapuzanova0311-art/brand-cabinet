import { type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { loading } = useAuth()
  const hasToken = Boolean(localStorage.getItem('token'))

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-400">
        Загрузка…
      </div>
    )
  }

  if (!hasToken) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
