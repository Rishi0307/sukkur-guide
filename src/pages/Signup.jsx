import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { AuthCard, Field } from './Login.jsx'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const next = location.state?.from || '/planner'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.name.trim().length < 2) return setError('Please enter your name.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setBusy(true)
    try {
      await signup(form)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err.message || 'Could not create your account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Create your account" subtitle="Sign up to plan your Sukkur trip with AI.">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full name" autoComplete="name" required maxLength={60} value={form.name} onChange={set('name')} />
        <Field label="Email" type="email" autoComplete="email" required maxLength={100} value={form.email} onChange={set('email')} />
        <Field label="Password" type="password" autoComplete="new-password" required value={form.password} onChange={set('password')} />
        <Field label="Confirm password" type="password" autoComplete="new-password" required value={form.confirm} onChange={set('confirm')} />
        {error && <p className="text-sm bg-red-50 text-red-700 rounded-xl px-4 py-3">{error}</p>}
        <button disabled={busy} className="w-full py-3 rounded-xl bg-indus-600 hover:bg-indus-700 disabled:opacity-60 text-white font-semibold">
          {busy ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-indus-600 hover:underline">Log in</Link>
      </p>
    </AuthCard>
  )
}
