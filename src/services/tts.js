const synth = window.speechSynthesis

const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text) {
  if (!isSupported) return
  stop()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = 0.95
  utterance.pitch = 1
  synth.speak(utterance)
}

export function stop() {
  if (!isSupported) return
  synth.cancel()
}

export function isSpeaking() {
  if (!isSupported) return false
  return synth.speaking
}
