import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MapView from '../components/MapView.jsx'
import { places, CATEGORIES, distanceKm, navigateUrl, getCategory } from '../data/places.js'

export default function MapPage() {
  const [category, setCategory] = useState('All')
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('')
  const [focus, setFocus] = useState(null)

  const shown = category === 'All' ? places : places.filter((p) => p.category === category)

  const nearby = useMemo(() => {
    if (!user) return []
    return shown
      .map((p) => ({ ...p, km: distanceKm(user, p) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 10)
  }, [user, shown])

  const findMe = () => {
    if (!navigator.geolocation) {
      setStatus('Your browser does not support location.')
      return
    }
    setStatus('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUser({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setFocus(null)
        setStatus('')
      },
      () => setStatus('Location permission was denied. Allow location access and try again.'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const chip = (active) =>
    `shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border ${
      active ? 'bg-indus-600 text-white border-indus-600' : 'bg-white text-indus-700 border-indus-100'
    }`

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-indus-700">Sukkur Map</h1>
        <button onClick={findMe} className="bg-indus-600 hover:bg-indus-700 text-white text-sm font-semibold px-4 py-2 rounded-xl">
          📍 Near me
        </button>
      </div>
      {status && <p className="mt-2 text-sm text-amber-700">{status}</p>}

      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
        <button className={chip(category === 'All')} onClick={() => setCategory('All')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.key} className={chip(category === c.key)} onClick={() => setCategory(c.key)}>
            <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style={{ background: c.color }} />
            {c.label}
          </button>
        ))}
      </div>

      <MapView places={shown} user={user} focus={focus} className="mt-2 h-[60vh]" />
      <p className="mt-2 text-xs text-slate-500">Tap a dot to see the place and get directions.</p>

      {nearby.length > 0 && (
        <section className="mt-6">
          <h2 className="font-semibold text-slate-900">Closest to you</h2>
          <ul className="mt-2 divide-y divide-slate-100 bg-white rounded-2xl ring-1 ring-slate-100">
            {nearby.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: getCategory(p.category).color }} />
                <button onClick={() => setFocus(p)} className="flex-1 text-left">
                  <span className="block font-medium text-slate-900">{p.name}</span>
                  <span className="text-xs text-slate-500">{p.km.toFixed(1)} km away</span>
                </button>
                <Link to={`/places/${p.id}`} className="text-sm text-indus-600">Details</Link>
                <a href={navigateUrl(p)} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-indus-700">Go</a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
