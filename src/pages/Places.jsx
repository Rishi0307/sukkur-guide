import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { places, CATEGORIES } from '../data/places.js'
import PlaceCard from '../components/PlaceCard.jsx'

export default function Places() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || 'All'
  const [query, setQuery] = useState('')

  const setCategory = (c) => {
    if (c === 'All') setParams({})
    else setParams({ category: c })
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return places.filter((p) => {
      const matchCat = category === 'All' || p.category === category
      const matchText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      return matchCat && matchText
    })
  }, [query, category])

  const chip = (active) =>
    `shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition ${
      active
        ? 'bg-indus-600 text-white border-indus-600'
        : 'bg-white text-indus-700 border-indus-100 hover:bg-indus-50'
    }`

  return (
    <div>
      <h1 className="text-2xl font-bold text-indus-700">Places in Sukkur</h1>
      <p className="text-slate-600 mt-1">{places.length} places to explore along the Indus.</p>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or area…"
        className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indus-500"
      />

      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
        <button className={chip(category === 'All')} onClick={() => setCategory('All')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.key} className={chip(category === c.key)} onClick={() => setCategory(c.key)}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <p className="mt-2 text-sm text-slate-500">{results.length} found</p>

      {results.length === 0 ? (
        <p className="text-center text-slate-500 py-16">No places match your search.</p>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => <PlaceCard key={p.id} place={p} />)}
        </div>
      )}
    </div>
  )
}
