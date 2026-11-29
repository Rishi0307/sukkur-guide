import { Link } from 'react-router-dom'

// Fill these in when the team has an updates channel. Empty = button hidden.
const WHATSAPP_NUMBER = '' // e.g. '923001234567' (country code, no + or spaces)
const EMAIL = '' // e.g. 'team@example.com'

export default function ComingSoon() {
  return (
    <div className="max-w-xl mx-auto text-center py-12">
      <span className="text-6xl">🍽️💳</span>
      <h1 className="mt-4 text-3xl font-bold text-indus-700">Coming soon</h1>
      <p className="mt-3 text-slate-700">
        Table booking at Sukkur restaurants and online payments are coming soon.
      </p>
      <p className="mt-1 text-sm text-slate-500">For now, call the restaurant or hotel directly before you visit.</p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {WHATSAPP_NUMBER && (
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Please send me Indus Explorer updates')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 text-white font-semibold px-5 py-3 rounded-xl"
          >
            Get updates on WhatsApp
          </a>
        )}
        {EMAIL && (
          <a href={`mailto:${EMAIL}?subject=Indus Explorer updates`} className="bg-white ring-1 ring-indus-500 text-indus-700 font-semibold px-5 py-3 rounded-xl">
            Email us
          </a>
        )}
        <Link to="/places" className="bg-indus-600 text-white font-semibold px-5 py-3 rounded-xl">Explore places</Link>
      </div>
    </div>
  )
}
