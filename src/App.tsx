import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import LoginPage from './components/auth/LoginPage'
import SignUpPage from './components/auth/SignUpPage'
import AppShell from './components/layout/AppShell'

export default function App() {
  const { user, loading } = useAuth()
  const [authPage, setAuthPage] = useState<'login' | 'signup'>('login')

  if (loading && !user) return <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">Loading...</div>

  if (!user) {
    return authPage === 'login' ? (
      <LoginPage onSwitch={() => setAuthPage('signup')} />
    ) : (
      <SignUpPage onSwitch={() => setAuthPage('login')} />
    )
  }

  return <AppShell />
}
