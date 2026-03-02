const API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-6'

function buildPrompt(areaName, interests, userLat, userLng) {
  const gpsLine =
    userLat != null && userLng != null
      ? `User GPS: ${userLat.toFixed(5)}, ${userLng.toFixed(5)}`
      : 'User GPS: unavailable'

  const interestsLine = interests?.trim()
    ? `User interests: "${interests.trim()}"`
    : ''

  return `You are a knowledgeable local historian and storyteller.

Area: "${areaName}"
${gpsLine}
${interestsLine}

Generate a walking tour with 5-8 chapters covering interesting historical, cultural, or notable spots within approximately 1 km of the user's location (or the centre of the named area if GPS is unavailable).

IMPORTANT: Return ONLY valid JSON with no markdown, no code fences, no extra text. Schema:
{
  "tourTitle": "string",
  "chapters": [
    {
      "id": 1,
      "title": "string",
      "lat": number,
      "lng": number,
      "radius": 50,
      "narration": "string (2-3 sentences of engaging spoken narration)"
    }
  ]
}

Use real coordinates for real places in that area. Each chapter narration should be vivid and suitable for text-to-speech.`
}

export async function generateTour(areaName, interests, userLat, userLng) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('No API key configured. Add VITE_ANTHROPIC_API_KEY to .env')

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: buildPrompt(areaName, interests, userLat, userLng),
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Claude API error ${response.status}: ${err}`)
  }

  const data = await response.json()
  const raw = data.content?.[0]?.text ?? ''

  let tour
  try {
    tour = JSON.parse(raw)
  } catch {
    throw new Error('Claude returned invalid JSON. Please try again.')
  }

  if (!Array.isArray(tour.chapters) || tour.chapters.length === 0) {
    throw new Error('Tour had no chapters. Please try again.')
  }

  return tour
}

export function areaSlug(areaName) {
  return areaName.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function saveTour(areaName, tour) {
  localStorage.setItem(`tour:${areaSlug(areaName)}`, JSON.stringify(tour))
}

export function loadTour(areaName) {
  const raw = localStorage.getItem(`tour:${areaSlug(areaName)}`)
  return raw ? JSON.parse(raw) : null
}
