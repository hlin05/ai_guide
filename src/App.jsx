import { useState, useEffect } from 'react'
import { SearchView } from './components/SearchView'
import { MapView } from './components/MapView'

const LAST_TOUR_KEY = 'tour:last'

export default function App() {
  const [view, setView] = useState('search')
  const [tour, setTour] = useState(null)
  const [initialGps, setInitialGps] = useState(null)

  // On load, check for a recent tour to resume
  useEffect(() => {
    const raw = localStorage.getItem(LAST_TOUR_KEY)
    if (raw) {
      try {
        const saved = JSON.parse(raw)
        const resume = window.confirm(`Resume last tour: "${saved.tourTitle}"?`)
        if (resume) {
          setTour(saved)
          setView('map')
        }
      } catch {
        localStorage.removeItem(LAST_TOUR_KEY)
      }
    }
  }, [])

  function handleTourReady(newTour, gps) {
    // Reset played flags for fresh exploration
    const freshTour = {
      ...newTour,
      chapters: newTour.chapters.map((ch) => ({ ...ch, played: false })),
    }
    localStorage.setItem(LAST_TOUR_KEY, JSON.stringify(freshTour))
    setTour(freshTour)
    setInitialGps(gps)
    setView('map')
  }

  function handleBack() {
    setView('search')
    setTour(null)
  }

  if (view === 'map' && tour) {
    return <MapView tour={tour} initialGps={initialGps} onBack={handleBack} />
  }

  return <SearchView onTourReady={handleTourReady} />
}
