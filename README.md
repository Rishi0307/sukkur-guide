# Indus Explorer – Sukkur Guide

A mobile-friendly guide to Sukkur: 38 places, a live map, weather, and an AI trip planner with a demo paywall.

## 1. Run it on your laptop

1. Open this folder in VS Code.
2. In the terminal, run:
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

Everything works straight away except the AI planner, which needs a Groq key (step 2).

## 2. Turn on the AI planner (free, about 3 minutes)

1. Go to https://console.groq.com and sign in with Google.
2. Open **API Keys**, click **Create API Key** and copy it.
3. In this folder, make a copy of `.env.example` and name it `.env`.
4. Paste your key after `GROQ_API_KEY=` and save.
5. Stop the dev server (Ctrl + C) and run `npm run dev` again.

Never share the `.env` file or put the key in the React code. `.gitignore` already keeps `.env` out of GitHub.

## 3. Put it online (Vercel)

1. Push this folder to a new GitHub repository.
2. On https://vercel.com click **Add New → Project** and import the repository. Keep the default settings.
3. Under **Environment Variables** add:
   - `GROQ_API_KEY` = your key
   - `LLM_PROVIDER` = `groq`
   - `LLM_MODEL` = `openai/gpt-oss-20b`
4. Click **Deploy**. Open the link on your phone and test the map, Navigate, Near me, weather and the planner.

## Adding photos

Put photos in `public/images/`, named by place id, for example `sukkur-barrage.jpg`.
All ids are in `src/data/places.js`. Places without a photo show a coloured category cover.

## Adding phone numbers

After you confirm a number by phone, add it to that place's `phone` field in `src/data/places.js`
(for example `phone: '+92 71 1234567'`). The Call button then appears on its page.

## Where things are

| File | What it does |
| --- | --- |
| `src/data/places.js` | All 38 places (names, coordinates, descriptions, photos, phones) |
| `src/pages/` | Home, Places, PlaceDetail, MapPage, Planner, ComingSoon |
| `src/components/MapView.jsx` | The map (OpenStreetMap, no key or card needed) |
| `src/components/DemoCheckout.jsx` | The simulated payment screen (no real money) |
| `api/plan-trip.js` | Server function that calls Groq and checks the AI's answer |
| `vercel.json` | Stops 404 errors when refreshing a page on Vercel |

## Demo notes

- Payment is simulated. Every payment screen says "Demo mode: no real money is charged".
- The paid flag is stored in the browser, so it is not real protection; a real version needs accounts and a payment provider.
- The map uses OpenStreetMap instead of Google Maps, so no billing card is needed. The Navigate buttons still open Google Maps directions.
