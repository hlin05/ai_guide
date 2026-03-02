import { useState, useEffect, useRef } from 'react'
import { haversineDistance } from '../utils/geo'
import { speak, isSpeaking } from '../services/tts'

const CHECK_INTERVAL_MS = 10_000

/**
 * Watches proximity to chapter locations and triggers TTS narration.
 * Returns the currently active chapter (the one being narrated), or null.
 */
export function useProximity(chapters, userLat, userLng) {
  const [activeChapter, setActiveChapter] = useState(null)
  const playedIds = useRef(new Set())

  useEffect(() => {
    if (!chapters?.length || userLat == null || userLng == null) return

    function check() {
      // Don't interrupt ongoing narration
      if (isSpeaking()) return

      const nearby = chapters.find(
        (ch) =>
          !playedIds.current.has(ch.id) &&
          haversineDistance(userLat, userLng, ch.lat, ch.lng) <= ch.radius
      )

      if (nearby) {
        playedIds.current.add(nearby.id)
        setActiveChapter(nearby)
        speak(nearby.narration)
      }
    }

    check() // run immediately on mount / position change
    const id = setInterval(check, CHECK_INTERVAL_MS)
    return () => clearInterval(id)
  }, [chapters, userLat, userLng])

  function dismissActive() {
    speak('') // stop current speech
    setActiveChapter(null)
  }

  return { activeChapter, dismissActive }
}
