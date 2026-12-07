import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/places', label: 'Places' },
  { to: '/map', label: 'Map' },
  { to: '/planner', label: 'Trip Planner' },
  { to: '/coming-soon', label: 'Bookings' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const cls = ({ isActive }) =>
    `block px-3 py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-indus-600 text-white' : 'text-indus-700 hover:bg-indus-50'
    }`

  const doLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const firstName = user?.name.split(' ')[0]

  return (
    <header className="bg-white border-b border-indus-100 sticky top-0 z-50">
      <nav className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Link to="/" className="font-bold text-indus-700 text-lg shrink-0">Indus Explorer</Link>
        <button
          className="lg:hidden p-2 text-indus-700"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
        <div className="hidden lg:flex items-center gap-1">
          <ul className="flex gap-1">
            {links.map((l) => (
              <li key={l.to}><NavLink to={l.to} end className={cls}>{l.label}</NavLink></li>
            ))}
          </ul>
          <span className="w-px h-6 bg-slate-200 mx-2" />
          {user ? (
            <>
              <span className="text-sm text-slate-600 px-2">Hi, <span className="font-semibold text-slate-900">{firstName}</span></span>
              <button onClick={doLogout} className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100">Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={cls}>Log in</NavLink>
              <Link to="/signup" className="px-3 py-2 rounded-lg text-sm font-semibold bg-indus-600 text-white hover:bg-indus-700">Sign up</Link>
            </>
          )}
        </div>
      </nav>
      {open && (
        <div className="lg:hidden px-4 pb-3">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end className={cls} onClick={() => setOpen(false)}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
            {user ? (
              <>
                <span className="flex-1 text-sm text-slate-600">Hi, <span className="font-semibold text-slate-900">{firstName}</span></span>
                <button onClick={doLogout} className="px-4 py-2 rounded-lg text-sm font-medium ring-1 ring-slate-200 text-slate-700">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center px-4 py-2 rounded-lg text-sm font-medium ring-1 ring-indus-500 text-indus-700">Log in</Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="flex-1 text-center px-4 py-2 rounded-lg text-sm font-semibold bg-indus-600 text-white">Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}