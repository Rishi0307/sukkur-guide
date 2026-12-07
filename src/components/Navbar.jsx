import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'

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
  const cls = ({ isActive }) =>
    `block px-3 py-2 rounded-lg text-sm font-medium ${
      isActive ? 'bg-indus-600 text-white' : 'text-indus-700 hover:bg-indus-50'
    }`

  return (
    <header className="bg-white border-b border-indus-100 sticky top-0 z-50">
      <nav className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-indus-700 text-lg">Indus Explorer</Link>
        <button
          className="md:hidden p-2 text-indus-700"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
        <ul className="hidden md:flex gap-1">
          {links.map((l) => (
            <li key={l.to}><NavLink to={l.to} end className={cls}>{l.label}</NavLink></li>
          ))}
        </ul>
      </nav>
      {open && (
        <ul className="md:hidden px-4 pb-3 space-y-1">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end className={cls} onClick={() => setOpen(false)}>{l.label}</NavLink>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
