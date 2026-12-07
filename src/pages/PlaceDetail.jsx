import { Link, useParams } from 'react-router-dom'
import PlaceImage from '../components/PlaceImage.jsx'
import MapView from '../components/MapView.jsx'
import { getPlace, getCategory, navigateUrl, whatsappUrl, distanceKm, CITY_CENTRE } from '../data/places.js'

export default function PlaceDetail() {
  const { id } = useParams()
  const place = getPlace(id)

  if (!place) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-600">Place not found.</p>
        <Link to="/places" className="text-indus-600 underline mt-2 inline-block">Back to places</Link>
      </div>
    )
  }

  const cat = getCategory(place.category)
  const km = distanceKm(CITY_CENTRE, place)

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/places" className="text-sm text-indus-600 hover:underline">← All places</Link>

      <PlaceImage place={place} showCredit className="mt-3 w-full h-56 sm:h-72 rounded-2xl overflow-hidden" />

      <span
        className="mt-4 inline-block text-xs font-semibold px-2 py-0.5 rounded-full text-white"
        style={{ background: cat.color }}
      >
        {cat.icon} {cat.label}
      </span>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{place.name}</h1>
      <p className="text-sm text-slate-500 mt-1">
        📍 {place.area} · {km.toFixed(1)} km from city centre
      </p>
      <p className="mt-4 text-slate-700 leading-relaxed">{place.description}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={navigateUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-[140px] text-center bg-indus-600 hover:bg-indus-700 text-white font-semibold px-5 py-3 rounded-xl"
        >
          🧭 Navigate
        </a>
        {place.whatsapp && (
          <a
            href={whatsappUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[140px] text-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-3 rounded-xl"
          >
            💬 {place.category === 'Stay' ? 'Book a room' : 'Book a table'}
          </a>
        )}
        {place.phone && (
          <a
            href={`tel:${place.phone}`}
            className="flex-1 min-w-[140px] text-center bg-white ring-1 ring-indus-500 text-indus-700 font-semibold px-5 py-3 rounded-xl"
          >
            📞 Call
          </a>
        )}
      </div>

      <MapView places={[place]} focus={place} className="mt-6 h-56" />

      <p className="mt-6 text-sm bg-amber-50 text-amber-800 ring-1 ring-amber-200 rounded-xl px-4 py-3">
        ⚠️ Verify opening hours and access before you visit.
      </p>
    </div>
  )
}