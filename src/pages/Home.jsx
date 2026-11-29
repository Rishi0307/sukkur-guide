import { Link } from 'react-router-dom'
import WeatherCard from '../components/WeatherCard.jsx'
import { CATEGORIES, places } from '../data/places.js'

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-indus-700 to-indus-500 text-white px-6 py-10 sm:px-10">
        <p className="text-sm uppercase tracking-widest text-indus-100">Welcome to Sukkur</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold leading-tight">Explore the city on the Indus</h1>
        <p className="mt-3 max-w-xl text-indus-50">
          Historic bridges, river islands, shrines and local food. {places.length} places, a live map and an AI trip planner in one guide.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/planner" className="bg-white text-indus-700 font-semibold px-5 py-3 rounded-xl">✨ Plan my trip with AI</Link>
          <Link to="/map" className="bg-white/15 ring-1 ring-white/40 font-semibold px-5 py-3 rounded-xl">🗺️ Open the map</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <WeatherCard />
        <div className="bg-sand-100 rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-sand-500">Seasonal tip</p>
          <p className="mt-2 font-semibold text-slate-900">Best time to visit: October to March</p>
          <p className="mt-1 text-sm text-slate-700">
            Winters are pleasant for sightseeing. Summers (April to September) are very hot, so plan outdoor visits for early morning or evening.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-slate-900">Browse by category</h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              to={`/places?category=${encodeURIComponent(c.key)}`}
              className="bg-white rounded-2xl p-4 ring-1 ring-slate-100 hover:shadow-md transition text-center"
            >
              <span className="text-3xl">{c.icon}</span>
              <p className="mt-1 font-medium text-slate-800 text-sm">{c.label}</p>
              <p className="text-xs text-slate-500">{places.filter((p) => p.category === c.key).length} places</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
