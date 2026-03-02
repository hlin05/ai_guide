import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useGeolocation } from '../hooks/useGeolocation'
import { useProximity } from '../hooks/useProximity'
import { ChapterCard } from './ChapterCard'

// Fix default Leaflet icon paths broken by bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
})

function makeNumberedIcon(num, played) {
  return L.divIcon({
    className: '',
    html: `<div class="chapter-pin ${played ? 'played' : ''}">${num}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  })
}

function UserMarker({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    if (lat != null && lng != null) map.setView([lat, lng], map.getZoom())
  }, [lat, lng, map])

  if (lat == null || lng == null) return null

  const icon = L.divIcon({
    className: '',
    html: '<div class="user-pin"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  })

  return <Marker position={[lat, lng]} icon={icon} />
}

export function MapView({ tour, initialGps, onBack }) {
  const { lat: userLat, lng: userLng, error: gpsError } = useGeolocation()
  const { activeChapter, dismissActive } = useProximity(tour.chapters, userLat, userLng)

  const centerLat = userLat ?? initialGps?.lat ?? tour.chapters[0]?.lat ?? 0
  const centerLng = userLng ?? initialGps?.lng ?? tour.chapters[0]?.lng ?? 0

  return (
    <div className="map-view">
      <div className="map-toolbar">
        <button className="btn-back" onClick={onBack}>← Back</button>
        <h2 className="tour-title">{tour.tourTitle}</h2>
        {gpsError && <span className="gps-warn">GPS: {gpsError}</span>}
      </div>

      <MapContainer
        center={[centerLat, centerLng]}
        zoom={15}
        className="leaflet-map"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <UserMarker lat={userLat} lng={userLng} />

        {tour.chapters.map((ch) => (
          <Marker
            key={ch.id}
            position={[ch.lat, ch.lng]}
            icon={makeNumberedIcon(ch.id, ch.played)}
          >
            <Popup>
              <strong>Chapter {ch.id}: {ch.title}</strong>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {activeChapter && (
        <ChapterCard chapter={activeChapter} onDismiss={dismissActive} />
      )}
    </div>
  )
}
