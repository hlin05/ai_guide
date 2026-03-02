import { useState, useEffect } from 'react'
import { isSpeaking, stop } from '../services/tts'

export function ChapterCard({ chapter, onDismiss }) {
  const [speaking, setSpeaking] = useState(true)

  // Poll isSpeaking every 500ms to update indicator
  useEffect(() => {
    const id = setInterval(() => setSpeaking(isSpeaking()), 500)
    return () => clearInterval(id)
  }, [])

  function handleSkip() {
    stop()
    onDismiss()
  }

  if (!chapter) return null

  return (
    <div className="chapter-card">
      <div className="chapter-card-inner">
        <span className="chapter-badge">Chapter {chapter.id}</span>
        <h2 className="chapter-title">{chapter.title}</h2>

        <div className="narration-status">
          {speaking ? (
            <span className="speaking-indicator">
              <span className="pulse" /> Narrating…
            </span>
          ) : (
            <span className="done-indicator">Narration complete</span>
          )}
        </div>

        <button className="btn-secondary" onClick={handleSkip}>
          {speaking ? 'Skip' : 'Close'}
        </button>
      </div>
    </div>
  )
}
