import { useEffect, useState } from 'react'
import { getCategory } from '../data/places.js'

// Each place is looked up once per visit
const cache = new Map()

// 1) Main photo of the place's Wikipedia article
async function wikipediaPhoto(title) {
  const url =
    'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1' +
    '&prop=pageimages&piprop=thumbnail&pithumbsize=1000&titles=' +
    encodeURIComponent(title)
  const r = await fetch(url)
  if (!r.ok) return null
  const d = await r.json()
  const page = d?.query?.pages ? Object.values(d.query.pages)[0] : null
  if (!page?.thumbnail?.source) return null
  return {
    src: page.thumbnail.source,
    page: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
    credit: 'Photo: Wikipedia / Wikimedia Commons',
  }
}

// 2) A free Wikimedia Commons photo taken within a short distance of the place
const GEO_CATEGORIES = ['Heritage', 'Religious', 'Scenic and Recreation']
const GEO_RADIUS_M = 300

async function nearbyCommonsPhoto(place) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*' +
    `&generator=geosearch&ggscoord=${place.lat}%7C${place.lng}&ggsradius=${GEO_RADIUS_M}` +
    '&ggsnamespace=6&ggslimit=10&prop=imageinfo&iiprop=url%7Cmime&iiurlwidth=1000'
  const r = await fetch(url)
  if (!r.ok) return null
  const d = await r.json()
  const files = d?.query?.pages ? Object.values(d.query.pages) : []
  const photo = files
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0)) // closest first
    .map((f) => ({ f, info: f.imageinfo?.[0] }))
    .find(({ info }) => info && /image\/(jpeg|png)/.test(info.mime) && (info.thumburl || info.url))
  if (!photo) return null
  return {
    src: photo.info.thumburl || photo.info.url,
    page: photo.info.descriptionurl,
    credit: 'Photo: Wikimedia Commons',
  }
}

function findOnlinePhoto(place) {
  if (!cache.has(place.id)) {
    cache.set(
      place.id,
      (async () => {
        try {
          if (place.wiki) {
            const w = await wikipediaPhoto(place.wiki)
            if (w) return w
          }
          if (GEO_CATEGORIES.includes(place.category)) {
            return await nearbyCommonsPhoto(place)
          }
          return null
        } catch {
          return null
        }
      })(),
    )
  }
  return cache.get(place.id)
}

/**
 * Photo order:
 * 1. Your own photo in public/images/<id>.jpg
 * 2. Wikipedia article photo, or a free Commons photo taken near the place
 * 3. A coloured category cover
 */
export default function PlaceImage({ place, className = '', showCredit = false }) {
  const [stage, setStage] = useState('local') // local | online | cover
  const [online, setOnline] = useState(null)
  const cat = getCategory(place.category)

  useEffect(() => {
    setStage(place.image ? 'local' : 'online')
    setOnline(null)
  }, [place.id])

  useEffect(() => {
    if (stage !== 'online') return
    let alive = true
    findOnlinePhoto(place).then((res) => {
      if (!alive) return
      if (res) setOnline(res)
      else setStage('cover')
    })
    return () => {
      alive = false
    }
  }, [stage, place.id])

  if (stage === 'local') {
    return (
      <img
        src={place.image}
        alt={place.name}
        loading="lazy"
        onError={() => setStage('online')}
        className={`object-cover ${className}`}
      />
    )
  }

  if (stage === 'online' && online) {
    return (
      <div className={`relative ${className}`}>
        <img
          src={online.src}
          alt={place.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setStage('cover')}
          className="w-full h-full object-cover rounded-[inherit]"
        />
        {showCredit && online.page && (
          <a
            href={online.page}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-2 right-2 text-[10px] bg-black/55 text-white px-2 py-0.5 rounded"
          >
            {online.credit}
          </a>
        )}
      </div>
    )
  }

  if (stage === 'online') {
    return <div className={`bg-slate-200 animate-pulse ${className}`} />
  }

  return (
    <div
      className={`flex flex-col items-center justify-center text-white ${className}`}
      style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}cc)` }}
    >
      <span className="text-4xl">{cat.icon}</span>
      <span className="mt-1 text-xs font-medium opacity-90">{cat.label}</span>
    </div>
  )
}
