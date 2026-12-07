// Vercel serverless function: POST /api/plan-trip
// Builds a Sukkur itinerary with Groq, using ONLY places from src/data/places.js.
// The Groq key stays here on the server (env var GROQ_API_KEY), never in the browser.

import { places } from '../src/data/places.js'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const HOT_MONTHS = ['April', 'May', 'June', 'July', 'August', 'September']
const INTERESTS = ['heritage', 'religious', 'food', 'scenic']
const GROUPS = ['solo', 'friends', 'family']
const BUDGETS = ['low', 'medium', 'high']
const PLACE_IDS = new Set(places.map((p) => p.id))
const DAY_OPTIONS = [2, 3, 5]

// ---- Basic per-visitor rate limit (weak on serverless; also enable Vercel Firewall rate limiting) ----
const hits = new Map()
const LIMIT = 6 // requests
const WINDOW_MS = 10 * 60 * 1000 // per 10 minutes
function rateLimited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  list.push(now)
  hits.set(ip, list)
  return list.length > LIMIT
}

// ---- Input checks: everything must come from a fixed list ----
function validate(body) {
  if (!body || typeof body !== 'object') return 'Invalid request.'
  if (JSON.stringify(body).length > 1000) return 'Request is too large.'
  const days = Number(body.days)
  if (!DAY_OPTIONS.includes(days)) return 'Days must be 2, 3 or 5.'
  if (!Array.isArray(body.interests) || body.interests.length < 1 || body.interests.length > 4) return 'Pick at least one interest.'
  if (!body.interests.every((i) => INTERESTS.includes(i))) return 'Unknown interest.'
  if (!GROUPS.includes(body.group)) return 'Unknown group type.'
  if (!MONTHS.includes(body.month)) return 'Unknown month.'
  if (!BUDGETS.includes(body.budget)) return 'Unknown budget.'
  return null
}

function buildPrompt({ days, interests, group, month, budget }) {
  const list = places
    .map((p) => `${p.id} | ${p.name} | ${p.category} | ${p.area} | ${p.lat.toFixed(4)},${p.lng.toFixed(4)}`)
    .join('\n')
  const hot = HOT_MONTHS.includes(month)

  const system = `You are a local travel planner for Sukkur, Sindh, Pakistan.
Rules:
- Use ONLY places from the PLACE LIST. Never invent places, prices, ticket costs or opening hours.
- For every stop, "placeId" must be copied exactly from the first column of the PLACE LIST.
- Group places that are close to each other (use the coordinates) on the same day.
- 3 to 5 stops per day, in a sensible travel order, with times between 07:00 and 22:00.
- Include one Food place per day for a meal when possible. Do not repeat a place across days.
- ${hot ? 'This is a very hot month: put outdoor places only in early morning (before 10:00) or evening (after 17:00).' : 'The weather is usually pleasant, so outdoor places are fine during the day.'}
- Budget "${budget}": ${budget === 'low' ? 'prefer free sights and simple local food' : budget === 'high' ? 'comfortable cafés and hotels are fine' : 'mix free sights with mid-range food'}.
- Each "reason" is one short sentence (max 20 words) about why this stop suits this traveller.
Reply with JSON only, in exactly this shape:
{"title": string, "days": [{"day": number, "theme": string, "stops": [{"placeId": string, "time": "HH:MM", "reason": string}]}], "tips": [string]}`

  const user = `PLACE LIST (id | name | category | area | lat,lng):
${list}

TRAVELLER:
- Days: ${days}
- Interests: ${interests.join(', ')}
- Group: ${group}
- Month: ${month}
- Budget: ${budget}

Make a ${days}-day plan with exactly ${days} item(s) in "days". Give 2 or 3 short practical tips.`

  return { system, user }
}

// Checks the model's JSON; drops unknown places; returns null if unusable.
function cleanPlan(raw, days) {
  let plan
  try {
    plan = JSON.parse(raw)
  } catch {
    return null
  }
  if (!plan || !Array.isArray(plan.days)) return null
  const seen = new Set()
  const cleanDays = plan.days.slice(0, days).map((d, i) => ({
    day: i + 1,
    theme: String(d?.theme || `Day ${i + 1}`).slice(0, 80),
    stops: (Array.isArray(d?.stops) ? d.stops : [])
      .filter((s) => s && PLACE_IDS.has(s.placeId) && !seen.has(s.placeId) && seen.add(s.placeId))
      .slice(0, 6)
      .map((s) => ({
        placeId: s.placeId,
        time: /^\d{1,2}:\d{2}$/.test(String(s.time)) ? String(s.time) : '',
        reason: String(s.reason || '').slice(0, 200),
      })),
  }))
  if (cleanDays.length !== days || cleanDays.some((d) => d.stops.length === 0)) return null
  return {
    title: String(plan.title || 'Your Sukkur trip').slice(0, 100),
    days: cleanDays,
    tips: (Array.isArray(plan.tips) ? plan.tips : []).slice(0, 3).map((t) => String(t).slice(0, 200)),
  }
}

async function callGroq(prompt) {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'openai/gpt-oss-20b',
      reasoning_effort: 'low',
      temperature: 0.6,
      max_completion_tokens: 4000,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
      ],
    }),
  })
  if (res.status === 429) return { rateLimited: true }
  if (!res.ok) return { error: true, status: res.status }
  const data = await res.json()
  return { content: data?.choices?.[0]?.message?.content || '' }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' })

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: 'The trip planner is not set up yet (missing AI key).' })
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  if (rateLimited(ip)) {
    return res.status(429).json({ error: 'Too many plans in a short time. Please try again in a few minutes.' })
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body
  const problem = validate(body)
  if (problem) return res.status(400).json({ error: problem })

  // Free preview asks the AI for Day 1 only
  const preview = body.preview === true
  const days = preview ? 1 : Number(body.days)
  const prompt = buildPrompt({ ...body, days })

  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const out = await callGroq(prompt)
      if (out.rateLimited) return res.status(429).json({ error: 'Please try again in a minute.' })
      if (out.error) continue
      const plan = cleanPlan(out.content, days)
      if (plan) return res.status(200).json({ plan, preview })
    }
    return res.status(502).json({ error: 'The AI could not make a plan this time. Please try again.' })
  } catch {
    return res.status(502).json({ error: 'Could not reach the AI service. Please try again.' })
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}