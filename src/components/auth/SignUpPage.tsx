import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

interface SignUpPageProps {
  onSwitch: () => void
}

export default function SignUpPage({ onSwitch }: SignUpPageProps) {
  const { signup, loading, error, clearError } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)
    if (!username.trim()) { setLocalError('Username is required'); return }
    if (password.length < 6) { setLocalError('Password must be at least 6 characters'); return }
    if (password !== confirm) { setLocalError('Passwords do not match'); return }
    await signup(username.trim(), password)
  }

  const displayError = localError || error

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-md border border-gray-200 p-8 w-full max-w-sm flex flex-col gap-5"
      >
        <h1 className="text-2xl font-bold text-gray-800 text-center">Task Board</h1>
        <p className="text-sm text-gray-500 text-center -mt-3">Create your account</p>

        {displayError && (
          <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg flex items-center justify-between">
            <span>{displayError}</span>
            <button onClick={() => { clearError(); setLocalError(null) }} className="text-red-400 hover:text-red-600 ml-2">&times;</button>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Username</label>
          <input
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={username}
            onChange={e => setUsername(e.target.value)}
            autoFocus
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Password</label>
          <input
            type="password"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">Confirm Password</label>
          <input
            type="password"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <p className="text-sm text-gray-500 text-center">
          Already have an account?{' '}
          <button type="button" onClick={onSwitch} className="text-blue-600 hover:underline">
            Sign in
          </button>
        </p>
      </form>
    </div>
  )
}
