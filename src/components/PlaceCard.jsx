import { Link } from 'react-router-dom'
import PlaceImage from './PlaceImage.jsx'
import { getCategory, distanceKm, CITY_CENTRE } from '../data/places.js'

export default function PlaceCard({ place }) {
  const cat = getCategory(place.category)
  const km = distanceKm(CITY_CENTRE, place)

  return (
    <Link
      to={`/places/${place.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm ring-1 ring-slate-100 hover:shadow-md hover:-translate-y-0.5 transition"
    >
      <PlaceImage place={place} className="w-full h-40" />
      <div className="p-4">
        <span
          className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full text-white"
          style={{ background: cat.color }}
        >
          {cat.icon} {cat.label}
        </span>
        <h3 className="mt-2 font-semibold text-slate-900 group-hover:text-indus-700">{place.name}</h3>
        <p className="mt-1 text-sm text-slate-600 line-clamp-2">{place.description}</p>
        <p className="mt-2 text-xs text-slate-500">
          📍 {place.area} · {km.toFixed(1)} km from centre
        </p>
      </div>
    </Link>
  )
}
