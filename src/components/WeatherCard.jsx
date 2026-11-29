import { useEffect, useState } from 'react'

const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=27.7052&longitude=68.8574' +
  '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code' +
  '&timezone=Asia%2FKarachi'

function describe(code) {
  if (code === 0) return ['Clear sky', '☀️']
  if (code <= 2) return ['Partly cloudy', '🌤️']
  if (code === 3) return ['Overcast', '☁️']
  if (code <= 48) return ['Fog / haze', '🌫️']
  if (code <= 57) return ['Drizzle', '🌦️']
  if (code <= 67) return ['Rain', '🌧️']
  if (code <= 77) return ['Snow', '❄️']
  if (code <= 82) return ['Rain showers', '🌧️']
  return ['Thunderstorm', '⛈️']
}

export default function WeatherCard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(URL)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setData(d.current))
      .catch(() => setError(true))
  }, [])

  if (error) {
    return <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-100 text-sm text-slate-500">Weather is unavailable right now.</div>
  }
  if (!data) {
    return <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-100 animate-pulse h-28" />
  }

  const [label, icon] = describe(data.weather_code)
  const hot = data.temperature_2m >= 38

  return (
    <div className="bg-white rounded-2xl p-5 ring-1 ring-slate-100">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sukkur right now</p>
      <div className="mt-2 flex items-center gap-4">
        <span className="text-5xl">{icon}</span>
        <div>
          <p className="text-4xl font-bold text-slate-900">{Math.round(data.temperature_2m)}°C</p>
          <p className="text-slate-600">{label}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-500">
        Feels like {Math.round(data.apparent_temperature)}°C · Humidity {data.relative_humidity_2m}% · Wind {Math.round(data.wind_speed_10m)} km/h
      </p>
      {hot && (
        <p className="mt-3 text-sm bg-red-50 text-red-700 rounded-xl px-3 py-2">
          🔥 Very hot today. Visit outdoor places early morning or evening and carry water.
        </p>
      )}
    </div>
  )
}
