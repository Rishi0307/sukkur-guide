import { Link } from 'react-router-dom'
import {
  EMAIL, TEAM_NAME, ORGANISATION, LOCATION,
  whatsappLink, emailLink, prettyNumber,
} from '../data/contact.js'

const TOPICS = [
  { label: 'Suggest a place', text: 'I would like to suggest a place for the Sukkur guide: ' },
  { label: 'Report wrong info', text: 'I found wrong information in the Sukkur guide. Place: ' },
  { label: 'List my business', text: 'I would like to list my restaurant/hotel in the Sukkur guide. Name: ' },
]

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}

export default function Contact() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-indus-700">Contact us</h1>
      <p className="text-slate-600 mt-1">
        Questions, suggestions or found something wrong? The {TEAM_NAME} would love to hear from you.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl p-5 transition"
        >
          <span className="shrink-0 w-12 h-12 rounded-full bg-white/20 flex items-center justify-center"><WhatsAppIcon /></span>
          <span>
            <span className="block font-semibold text-lg">Chat on WhatsApp</span>
            <span className="block text-sm text-emerald-50">{prettyNumber()}</span>
          </span>
        </a>

        <a
          href={emailLink()}
          className="flex items-center gap-4 bg-white hover:bg-indus-50 ring-1 ring-indus-100 text-indus-700 rounded-2xl p-5 transition"
        >
          <span className="shrink-0 w-12 h-12 rounded-full bg-indus-50 flex items-center justify-center"><MailIcon /></span>
          <span className="min-w-0">
            <span className="block font-semibold text-lg">Send an email</span>
            <span className="block text-sm text-slate-600 truncate">{EMAIL}</span>
          </span>
        </a>
      </div>

      <section className="mt-8">
        <h2 className="font-semibold text-slate-900">Quick messages</h2>
        <p className="text-sm text-slate-500">Tap one to open WhatsApp with the message already started.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <a
              key={t.label}
              href={whatsappLink(t.text)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-white ring-1 ring-slate-200 text-sm font-medium text-slate-700 hover:ring-indus-500"
            >
              {t.label}
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8 bg-sand-100 rounded-2xl p-5">
        <h2 className="font-semibold text-slate-900">About us</h2>
        <p className="mt-1 text-sm text-slate-700">
          Indus Explorer is a student project by the {TEAM_NAME} at {ORGANISATION}, helping visitors discover Sukkur.
        </p>
        <p className="mt-2 text-sm text-slate-500">📍 {LOCATION}</p>
      </section>

      <p className="mt-6 text-sm text-slate-500">
        Looking for table bookings? <Link to="/coming-soon" className="text-indus-600 underline">They are coming soon</Link>.
      </p>
    </div>
  )
}
