import { Link } from 'react-router-dom'
import PlaceImage from '../components/PlaceImage.jsx'
import { places, getCategory, whatsappUrl, navigateUrl } from '../data/places.js'

// Every place that has a WhatsApp number in places.js shows up here automatically
const bookable = places.filter((p) => p.whatsapp)

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z" />
    </svg>
  )
}

export default function Bookings() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-indus-700">Book a table or room</h1>
      <p className="text-slate-600 mt-1">
        Tap WhatsApp to chat directly with the restaurant or hotel and arrange your booking with them.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bookable.map((p) => {
          const cat = getCategory(p.category)
          return (
            <div key={p.id} className="bg-white rounded-2xl overflow-hidden shadow-sm ring-1 ring-slate-100 flex flex-col">
              <Link to={`/places/${p.id}`}>
                <PlaceImage place={p} className="w-full h-44" />
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <span
                  className="self-start text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                  style={{ background: cat.color }}
                >
                  {cat.icon} {p.category === 'Stay' ? 'Hotel' : 'Restaurant'}
                </span>
                <Link to={`/places/${p.id}`} className="mt-2 font-semibold text-slate-900 hover:text-indus-700">
                  {p.name}
                </Link>
                <p className="text-xs text-slate-500 mt-1">📍 {p.area}</p>

                <div className="mt-4 flex gap-2 mt-auto pt-4">
                  <a
                    href={whatsappUrl(p)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-3 rounded-xl"
                  >
                    <WhatsAppIcon /> {p.category === 'Stay' ? 'Book a room' : 'Book a table'}
                  </a>
                  <a
                    href={navigateUrl(p)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 rounded-xl ring-1 ring-indus-500 text-indus-700 font-semibold"
                    aria-label={`Directions to ${p.name}`}
                  >
                    🧭
                  </a>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-6 text-sm bg-amber-50 text-amber-800 ring-1 ring-amber-200 rounded-xl px-4 py-3">
        You book directly with the restaurant or hotel. Indus Explorer does not take bookings or payments.
      </p>
    </div>
  )
}