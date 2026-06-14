import { useAuth } from './context/AuthContext'
import LoginPage from './components/auth/LoginPage'
import AppShell from './components/layout/AppShell'

export default function App() {
  const { user, loading } = useAuth()

  if (loading && !user) return <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">Loading...</div>

  if (!user) return <LoginPage />

  return <AppShell />
}
