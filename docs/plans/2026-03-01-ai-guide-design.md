# AI Guide PWA — Design Document

**Date:** 2026-03-01
**Status:** Approved

---

## Overview

A location-aware AI guide app that:
1. Detects the user's GPS position
2. Generates a tour of local stories and history using Claude AI
3. Splits the tour into chapters tied to real GPS coordinates
4. Auto-plays audio narration (Web Speech API) when the user walks near each chapter's location

This is a **prototype / learning project** — browser-direct API calls, no backend required.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite (PWA) |
| Map | Leaflet + react-leaflet |
| GPS | Browser Geolocation API (`navigator.geolocation.watchPosition`) |
| AI Content | Claude API (`claude-sonnet-4-6`) called directly from browser |
| TTS | Browser Web Speech API (`SpeechSynthesisUtterance`) |
| Cache | localStorage (tours cached by area slug) |
| Deployment | Vercel (free, HTTPS, GitHub-connected) |

---

## Screen Flow

```
SearchView → MapView → ChapterCard overlay (auto-triggered by proximity)
```

1. **SearchView**: Area name input + optional "interests" field + GPS capture button
2. **MapView**: Leaflet map centred on user, chapter pins numbered, walking status
3. **ChapterCard**: Overlay when near a pin — shows title, narration playing indicator

---

## Data Flow

1. User enters area + interests → GPS fix captured
2. Claude API call → returns JSON tour with 5–8 chapters (each has lat/lng/radius/narration)
3. Tour stored in `localStorage` keyed by area slug
4. Map shows all chapter pins; `useProximity` hook checks every 10s
5. Within `radius` metres of a pin → Web Speech API plays narration → mark chapter played
6. Returning to same area → load from localStorage cache (skip Claude call)

---

## Claude Prompt Structure

```
Area: "{areaName}"
User GPS: {lat}, {lng}
User interests: "{interestsText}" (optional)

Generate 5-8 chapters for interesting historical/cultural spots within ~1km.
Return JSON: { tourTitle, chapters: [{ id, title, lat, lng, radius: 50, narration }] }
```

---

## Error Handling

| Scenario | Behaviour |
|----------|-----------|
| GPS denied | Fallback: use area name only (no GPS in prompt) |
| Claude API error / invalid JSON | Toast: "Could not generate tour, please try again" |
| No chapters in response | User-friendly message |
| Chapter already played | Marked `played: true`, skipped by proximity check |

---

## Project Structure

```
ai_guide/
├── .env                          # VITE_ANTHROPIC_API_KEY (gitignored)
├── .gitignore
├── index.html
├── vite.config.js                # PWA plugin config
├── package.json
├── docs/
│   └── plans/
│       └── 2026-03-01-ai-guide-design.md
└── src/
    ├── main.jsx
    ├── App.jsx                   # view state: 'search' | 'map'
    ├── components/
    │   ├── SearchView.jsx
    │   ├── MapView.jsx
    │   └── ChapterCard.jsx
    ├── hooks/
    │   ├── useGeolocation.js
    │   └── useProximity.js
    ├── services/
    │   ├── claude.js
    │   └── tts.js
    └── utils/
        └── geo.js
```
