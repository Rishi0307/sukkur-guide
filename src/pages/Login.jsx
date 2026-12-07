import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

export function AuthCard({ title, subtitle, children }) {
  return (
    <div className="max-w-md mx-auto py-6">
      <div className="bg-white rounded-3xl shadow-sm ring-1 ring-slate-100 p-6 sm:p-8">
        <p className="text-sm font-semibold text-indus-600">Indus Explorer</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600 text-sm">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indus-500"
      />
    </label>
  )
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const next = location.state?.from || '/planner'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login({ email, password })
      navigate(next, { replace: true })
    } catch (err) {
      setError(err.message || 'Could not log in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard
      title="Log in"
      subtitle={location.state?.reason === 'planner' ? 'Log in to use the AI Trip Planner.' : 'Welcome back! Log in to continue.'}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm bg-red-50 text-red-700 rounded-xl px-4 py-3">{error}</p>}
        <button disabled={busy} className="w-full py-3 rounded-xl bg-indus-600 hover:bg-indus-700 disabled:opacity-60 text-white font-semibold">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        New here?{' '}
        <Link to="/signup" state={location.state} className="font-semibold text-indus-600 hover:underline">Create an account</Link>
      </p>
    </AuthCard>
  )
}
