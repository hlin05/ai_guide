import { useState } from 'react'
import { generateTour, saveTour, loadTour } from '../services/claude'

export function SearchView({ onTourReady }) {
  const [areaName, setAreaName] = useState('')
  const [interests, setInterests] = useState('')
  const [gps, setGps] = useState(null)
  const [gpsStatus, setGpsStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function captureGps() {
    if (!navigator.geolocation) {
      setGpsStatus('GPS not available in this browser.')
      return
    }
    setGpsStatus('Locating…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGpsStatus(`GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`)
      },
      () => {
        setGps(null)
        setGpsStatus('Could not get location — tour will use area name only.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function handleGenerate() {
    if (!areaName.trim()) {
      setError('Please enter an area name.')
      return
    }
    setError('')

    // Cache hit — skip Claude call
    const cached = loadTour(areaName)
    if (cached) {
      onTourReady(cached, gps)
      return
    }

    setLoading(true)
    try {
      const tour = await generateTour(areaName, interests, gps?.lat, gps?.lng)
      saveTour(areaName, tour)
      onTourReady(tour, gps)
    } catch (err) {
      setError(err.message || 'Could not generate tour, please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="search-view">
      <header className="search-header">
        <h1>AI Guide</h1>
        <p>Walk through history, one story at a time.</p>
      </header>

      <div className="search-form">
        <label htmlFor="area">Area or neighbourhood</label>
        <input
          id="area"
          type="text"
          placeholder="e.g. Montmartre, Paris"
          value={areaName}
          onChange={(e) => setAreaName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
        />

        <label htmlFor="interests">Interests (optional)</label>
        <input
          id="interests"
          type="text"
          placeholder="e.g. ghost stories, food history, architecture"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
        />

        <button className="btn-secondary" onClick={captureGps}>
          📍 Get my location
        </button>
        {gpsStatus && <p className="gps-status">{gpsStatus}</p>}

        {error && <p className="error-msg">{error}</p>}

        <button
          className="btn-primary"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? 'Generating tour…' : 'Generate Tour'}
        </button>
      </div>
    </div>
  )
}
