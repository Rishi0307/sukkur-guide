import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Marker, Polyline, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Link } from 'react-router-dom'
import { CITY_CENTRE, getCategory, navigateUrl } from '../data/places.js'

// Moves the map so all given points are visible
function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], 15)
    else if (points.length > 1) map.fitBounds(points.map((p) => [p.lat, p.lng]), { padding: [40, 40] })
  }, [map, JSON.stringify(points.map((p) => [p.lat, p.lng]))])
  return null
}

function numberIcon(n) {
  return L.divIcon({
    className: '',
    html: `<div style="background:#0b6572;color:#fff;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)">${n}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

const userIcon = L.divIcon({
  className: '',
  html: '<div style="background:#2563eb;width:16px;height:16px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 4px rgba(37,99,235,.3)"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

function PlacePopup({ place }) {
  return (
    <div style={{ minWidth: 160 }}>
      <strong>{place.name}</strong>
      <div style={{ fontSize: 12, color: '#64748b' }}>{getCategory(place.category).label}</div>
      <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
        <a href={navigateUrl(place)} target="_blank" rel="noopener noreferrer">🧭 Navigate</a>
        <Link to={`/places/${place.id}`}>Details</Link>
      </div>
    </div>
  )
}

/**
 * places: places to show as coloured dots
 * route:  ordered places to show as numbered stops joined by a line
 * user:   {lat, lng} of the visitor (optional)
 */
export default function MapView({ places = [], route = [], user = null, focus = null, className = 'h-96' }) {
  const fitPoints = focus ? [focus] : route.length ? route : places.length ? places : [CITY_CENTRE]

  return (
    <div className={`rounded-2xl overflow-hidden ring-1 ring-slate-200 relative z-0 ${className}`}>
      <MapContainer center={[CITY_CENTRE.lat, CITY_CENTRE.lng]} zoom={13} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={fitPoints} />

        {places.map((p) => {
          const color = getCategory(p.category).color
          return (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={9}
              pathOptions={{ color: '#fff', weight: 2, fillColor: color, fillOpacity: 0.95 }}
            >
              <Popup><PlacePopup place={p} /></Popup>
            </CircleMarker>
          )
        })}

        {route.length > 1 && (
          <Polyline positions={route.map((p) => [p.lat, p.lng])} pathOptions={{ color: '#0b6572', weight: 4, dashArray: '8 8' }} />
        )}
        {route.map((p, i) => (
          <Marker key={`${p.id}-${i}`} position={[p.lat, p.lng]} icon={numberIcon(i + 1)}>
            <Popup><PlacePopup place={p} /></Popup>
          </Marker>
        ))}

        {user && (
          <Marker position={[user.lat, user.lng]} icon={userIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  )
}
