import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MapView from '../components/MapView.jsx'
import DemoCheckout, { DemoBadge } from '../components/DemoCheckout.jsx'
import { getPlace, getCategory, navigateUrl } from '../data/places.js'
import { useAuth } from '../auth.jsx'

const PRICE = 300
const DAY_OPTIONS = [2, 3, 5]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const HOT_MONTHS = ['April', 'May', 'June', 'July', 'August', 'September']
const INTERESTS = [
  { key: 'heritage', label: '🏛️ Heritage' },
  { key: 'religious', label: '🕌 Religious' },
  { key: 'food', label: '🍽️ Food' },
  { key: 'scenic', label: '🌊 Scenic' },
]

// localStorage helpers (wrapped so a blocked storage never breaks the page)
const store = {
  get(k, fallback) {
    try {
      const v = localStorage.getItem(k)
      return v ? JSON.parse(v) : fallback
    } catch {
      return fallback
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v))
    } catch {
      /* ignore */
    }
  },
}

export default function Planner() {
  const { user } = useAuth()
  const k = (name) => `${name}_${user.email}` // each account has its own plans and credits
  const [form, setForm] = useState(() =>
    (() => {
      const f = store.get(k('ie_form'), { days: 2, interests: ['heritage', 'food'], group: 'friends', month: MONTHS[new Date().getMonth()], budget: 'medium' })
      return DAY_OPTIONS.includes(f.days) ? f : { ...f, days: 2 } // older saved forms may still say 1 day
    })(),
  )
  const [credits, setCredits] = useState(() => store.get(k('ie_credits'), 0))
  const [saved, setSaved] = useState(() => store.get(k('ie_plan'), null)) // { plan, preview, form }
  const [stage, setStage] = useState(saved ? 'result' : 'form') // form | paywall | loading | result
  const [checkout, setCheckout] = useState(false)
  const [error, setError] = useState('')
  const [activeDay, setActiveDay] = useState(0)

  useEffect(() => store.set(k('ie_form'), form), [form])
  useEffect(() => store.set(k('ie_credits'), credits), [credits])

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleInterest = (k) =>
    update('interests', form.interests.includes(k) ? form.interests.filter((i) => i !== k) : [...form.interests, k])

  async function generate({ preview }) {
    setError('')
    setStage('loading')
    try {
      const res = await fetch('/api/plan-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, preview }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.plan) {
        setError(data.error || 'Something went wrong. Please try again.')
        setStage(preview ? 'paywall' : 'form')
        return
      }
      if (!preview) setCredits((c) => Math.max(0, c - 1))
      const next = { plan: data.plan, preview, form }
      setSaved(next)
      store.set(k('ie_plan'), next)
      setActiveDay(0)
      setStage('result')
    } catch {
      setError('Could not reach the planner. Check your internet and try again.')
      setStage(preview ? 'paywall' : 'form')
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (form.interests.length === 0) {
      setError('Pick at least one interest.')
      return
    }
    setError('')
    if (credits > 0) generate({ preview: false })
    else setStage('paywall')
  }

  const onPaid = () => {
    setCheckout(false)
    setCredits((c) => c + 1)
    generate({ preview: false })
  }

  const startOver = () => {
    setSaved(null)
    store.set(k('ie_plan'), null)
    setStage('form')
  }

  const hot = HOT_MONTHS.includes(form.month)
  const pill = (active) =>
    `px-3 py-2 rounded-xl text-sm font-medium ring-1 ${active ? 'bg-indus-600 text-white ring-indus-600' : 'bg-white text-slate-700 ring-slate-200'}`

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-indus-700">✨ AI Trip Planner</h1>
      <p className="text-sm text-slate-500">Hi {user.name.split(' ')[0]} 👋</p>
      <p className="text-slate-600 mt-1">Tell us about your trip and get a day-by-day plan using only real Sukkur places.</p>

      {error && <p className="mt-4 text-sm bg-red-50 text-red-700 rounded-xl px-4 py-3">{error}</p>}

      {/* ---------- FORM ---------- */}
      {stage === 'form' && (
        <form onSubmit={onSubmit} className="mt-6 bg-white rounded-2xl p-5 ring-1 ring-slate-100 space-y-5">
          <div>
            <p className="font-medium text-slate-800">How many days?</p>
            <div className="mt-2 flex gap-2">
              {DAY_OPTIONS.map((d) => (
                <button type="button" key={d} className={pill(form.days === d)} onClick={() => update('days', d)}>
                  {d} day{d > 1 ? 's' : ''}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-medium text-slate-800">Interests</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button type="button" key={i.key} className={pill(form.interests.includes(i.key))} onClick={() => toggleInterest(i.key)}>
                  {i.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-medium text-slate-800">Who is travelling?</p>
            <div className="mt-2 flex gap-2">
              {['solo', 'friends', 'family'].map((g) => (
                <button type="button" key={g} className={pill(form.group === g)} onClick={() => update('group', g)}>
                  {g[0].toUpperCase() + g.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="font-medium text-slate-800">Month of travel</span>
              <select
                value={form.month}
                onChange={(e) => update('month', e.target.value)}
                className="mt-2 w-full rounded-xl ring-1 ring-slate-200 px-3 py-2 bg-white"
              >
                {MONTHS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <div>
              <p className="font-medium text-slate-800">Budget</p>
              <div className="mt-2 flex gap-2">
                {['low', 'medium', 'high'].map((b) => (
                  <button type="button" key={b} className={pill(form.budget === b)} onClick={() => update('budget', b)}>
                    {b[0].toUpperCase() + b.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {hot && (
            <p className="text-sm bg-red-50 text-red-700 rounded-xl px-4 py-3">
              🔥 {form.month} is very hot in Sukkur. Your plan will keep outdoor visits to early morning and evening.
            </p>
          )}

          <button className="w-full py-3 rounded-xl bg-indus-600 hover:bg-indus-700 text-white font-semibold">
            Generate plan {credits > 0 && `(${credits} paid plan${credits > 1 ? 's' : ''} left)`}
          </button>
        </form>
      )}

      {/* ---------- PAYWALL ---------- */}
      {stage === 'paywall' && (
        <div className="mt-6 bg-white rounded-2xl p-6 ring-1 ring-indus-100 shadow-sm">
          <DemoBadge />
          <h2 className="mt-4 text-xl font-bold text-slate-900">AI Trip Plan: PKR {PRICE} per plan</h2>
          <ul className="mt-3 space-y-1 text-slate-700 text-sm">
            <li>✅ Full day-by-day itinerary ({form.days} day{form.days > 1 ? 's' : ''})</li>
            <li>✅ Route on the map with numbered stops</li>
            <li>✅ Nearby food and stays picked for your budget</li>
            <li>✅ Navigate to every stop in one tap</li>
          </ul>
          <div className="mt-5 grid sm:grid-cols-2 gap-3">
            <button onClick={() => setCheckout(true)} className="py-3 rounded-xl bg-indus-600 text-white font-semibold">
              Pay PKR {PRICE} (Demo)
            </button>
            <button onClick={() => generate({ preview: true })} className="py-3 rounded-xl ring-1 ring-indus-500 text-indus-700 font-semibold">
              Free preview (Day 1 only)
            </button>
          </div>
          <button onClick={() => setStage('form')} className="mt-3 text-sm text-slate-500 underline">← Change my answers</button>
        </div>
      )}

      {/* ---------- LOADING ---------- */}
      {stage === 'loading' && (
        <div className="mt-10 text-center">
          <div className="mx-auto w-10 h-10 border-4 border-indus-100 border-t-indus-600 rounded-full animate-spin" />
          <p className="mt-4 text-slate-600">Planning your Sukkur trip…</p>
        </div>
      )}

      {/* ---------- RESULT ---------- */}
      {stage === 'result' && saved && (
        <Result
          saved={saved}
          activeDay={activeDay}
          setActiveDay={setActiveDay}
          onUnlock={() => setCheckout(true)}
          onStartOver={startOver}
        />
      )}

      {checkout && <DemoCheckout price={PRICE} email={user.email} onClose={() => setCheckout(false)} onSuccess={onPaid} />}
    </div>
  )
}

function Result({ saved, activeDay, setActiveDay, onUnlock, onStartOver }) {
  const { plan, preview, form } = saved
  const day = plan.days[activeDay] || plan.days[0]
  const stops = day.stops.map((s) => ({ ...s, place: getPlace(s.placeId) })).filter((s) => s.place)
  const lockedDays = preview ? form.days - 1 : 0

  return (
    <div className="mt-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{plan.title}</h2>
          <p className="text-sm text-slate-500">
            {form.days} day{form.days > 1 ? 's' : ''} · {form.month} · {form.group} · {form.budget} budget
            {preview && ' · Free preview'}
          </p>
        </div>
        <button onClick={onStartOver} className="shrink-0 text-sm text-indus-600 underline">New plan</button>
      </div>

      {plan.days.length > 1 && (
        <div className="flex gap-2">
          {plan.days.map((d, i) => (
            <button
              key={d.day}
              onClick={() => setActiveDay(i)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold ${i === activeDay ? 'bg-indus-600 text-white' : 'bg-white ring-1 ring-slate-200'}`}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      )}

      <p className="font-semibold text-indus-700">Day {day.day}: {day.theme}</p>

      <MapView route={stops.map((s) => s.place)} className="h-72" />

      <ol className="space-y-3">
        {stops.map((s, i) => {
          const cat = getCategory(s.place.category)
          return (
            <li key={s.placeId} className="bg-white rounded-2xl p-4 ring-1 ring-slate-100 flex gap-3">
              <span className="shrink-0 w-8 h-8 rounded-full bg-indus-600 text-white font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-slate-500">{s.time || 'Flexible'} · {cat.icon} {cat.label}</p>
                <Link to={`/places/${s.place.id}`} className="font-semibold text-slate-900 hover:text-indus-700">{s.place.name}</Link>
                <p className="text-sm text-slate-600 mt-0.5">{s.reason}</p>
                <a href={navigateUrl(s.place)} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm font-semibold text-indus-600">
                  🧭 Navigate
                </a>
              </div>
            </li>
          )
        })}
      </ol>

      {lockedDays > 0 && (
        <div className="relative rounded-2xl overflow-hidden ring-1 ring-indus-100">
          <div className="p-5 blur-sm select-none pointer-events-none bg-white space-y-2" aria-hidden>
            <p className="font-semibold">Day 2: Riverside heritage and evening food</p>
            <p className="text-sm">1. ███████ ████ · 2. ████ ██████ · 3. ██████ ███</p>
            <p className="text-sm">4. ███ ████████ · 5. █████ ███ ████</p>
          </div>
          <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center text-center p-4">
            <p className="font-bold text-slate-900">🔒 {lockedDays} more day{lockedDays > 1 ? 's' : ''} in your plan</p>
            <button onClick={onUnlock} className="mt-3 px-5 py-3 rounded-xl bg-indus-600 text-white font-semibold">
              Unlock full plan · PKR {PRICE} (Demo)
            </button>
          </div>
        </div>
      )}

      {plan.tips?.length > 0 && (
        <div className="bg-sand-100 rounded-2xl p-4">
          <p className="font-semibold text-slate-900">Tips</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-slate-700 space-y-1">
            {plan.tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      )}

      <p className="text-sm bg-amber-50 text-amber-800 ring-1 ring-amber-200 rounded-xl px-4 py-3">
        ⚠️ AI plans can contain mistakes. Verify timings and access before you travel.
      </p>
    </div>
  )
}