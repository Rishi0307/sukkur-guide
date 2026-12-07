import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Places from './pages/Places.jsx'
import PlaceDetail from './pages/PlaceDetail.jsx'
import MapPage from './pages/MapPage.jsx'
import Planner from './pages/Planner.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Contact from './pages/Contact.jsx'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/places" element={<Places />} />
          <Route path="/places/:id" element={<PlaceDetail />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/coming-soon" element={<ComingSoon />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<p className="text-center py-20">Page not found.</p>} />
        </Routes>
      </main>
      <footer className="text-center text-xs text-slate-500 py-4">
        Indus Explorer · Sukkur IBA University · <Link to="/contact" className="underline">Contact us</Link>
      </footer>
    </div>
  )
}
