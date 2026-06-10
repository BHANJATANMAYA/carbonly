# Carbonly — Eco-Footprint Tracker & AI Coach

**Carbonly** empowers individuals to understand, track, and reduce their daily carbon footprint through personalized insights, gamified challenges, and a streaming AI-driven Carbon Coach.

---

## 7 Google Services Integration

The platform integrates 7 Google services, designed with **graceful degradation** so that all pages function 100% locally/offline using cached data if keys are unconfigured:

| Google Service | Usage | Offline Fallback Behavior |
|---|---|---|
| **Gemini 1.5 Flash** | Streams AI Carbon Coach recommendations | Local simulated generator typing replies |
| **Firebase Auth** | Authenticates users (Email, Google Provider) | Local storage guest session mock credentials |
| **Firestore DB** | Stores historical calculations & goals data | Local storage memory DB mock wrapper |
| **Cloud Translation v2** | Translates coach recommendations into 8 Indian regional languages | Serves English message text immediately |
| **Maps Places API** | Locates recycling, EV, organic & transit points | Lists curated static locations |
| **Google Calendar** | Generates Deep Links for challenge reminders | Pure URL encoder (requires no API key) |
| **Natural Language API** | Classifies chatbot query intents & sentiments | Local keyword heuristics intent-parsing |

---

## Architecture Highlights

```
+-------------------------------------------------------------+
|                        CARBONLY UI                          |
|    (React, TS, Tailwind CSS v3, Framer Motion, Recharts)    |
+-------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------+
|                 GLOBAL PERSISTENT STORE                     |
|                   (Zustand + Storage)                       |
+-------------------------------------------------------------+
                              |
           +------------------+------------------+
           |                                     |
           v (If API Keys Exist)                 v (Fallback)
+------------------------+             +----------------------+
|     CLOUD SERVICES     |             |    LOCAL MOCK API    |
|   - Firebase Auth      |             |   - MockAuth (Local) |
|   - Firestore DB       |             |   - MockDb (Local)   |
|   - Gemini 1.5 Flash   |             |   - Local Translate  |
|   - Translation API    |             |   - Cosine CosSim    |
|   - Places API / NL    |             |   - Keyword search   |
+------------------------+             +----------------------+
```

- **Offline-First Resilience**: If Firebase/Gemini credentials are not provided in the `.env.local` config, the app automatically transitions to a custom client-side mock framework that replicates Auth, Firestore, and AI streams.
- **Glassmorphism Design System**: Modern dark-theme aesthetics featuring deep colors, backdrops, micro-animations, Outfit font headings, and Inter body text.
- **Mathematical Calculation Model**: Math calculation engine (`emission-factors.ts`) backed by IPCC/EPA grid factors for Transportation, Home Energy, Food, and Waste.

---

## WCAG 2.1 AA Accessibility

Carbonly targets 100% WCAG 2.1 AA compliance:
- **Skip Navigation**: Accessible link target (`#main-content`) on first tab-press for screen readers.
- **Focus Trapping**: Modals trap focus properly.
- **Contrast Ratios**: Harmonious dark layout ensuring high readability contrast ≥ 4.5:1.
- **ARIA Annotations**: Interactive inputs, selectors, and dynamic AI coach stream regions carry structural labels.

---

## Test Coverage

The project contains a comprehensive Vitest test suite covering logic, calculations, caching, and service APIs.

| Test Module | Scope |
|---|---|
| `calculator.test.ts` | Validates IPCC emission factor math |
| `gamification.test.ts` | Validates Zustand points progression and badge leveling |
| `cache.test.ts` | Validates LRU cache eviction and TTL timeouts |
| `sanitize.test.ts` | Validates XSS character escaping and URL allowlisting |
| `apiClient.test.ts` | Validates safe fetch timeout, retries, and API key redaction |
| `calendarService.test.ts` | Validates calendar ISO format generation |
| `translationService.test.ts` | Validates translation cache hits and English fallbacks |
| `mapsService.test.ts` | Validates curated places filtering |
| `vertexService.test.ts` | Validates cosine similarity formula and keyword fallbacks |
| `analyticsService.test.ts` | Validates sentiment parsing and firestore REST logging |
| `gemini.test.ts` | Validates offline simulation streams |
| `firebase.test.ts` | Validates auth listener hook and memory Firestore CRUD |
| `App.test.tsx` | Validates React JSDOM element rendering |

---

## Setup & Execution

### Scripts

| Command | Action |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Spin up Vite local dev server |
| `npm run build` | Validate types and compile project build bundle |
| `npm run test` | Run all unit tests |
| `npm run test:coverage` | Run tests and generate Vitest code coverage report |
| `npm run lint` | Inspect code for ESLint styling and security issues |
| `npm run format` | Run Prettier formatter |

---

## Environment Variables Configuration

Create a `.env.local` file in the root directory and specify the following keys:

```env
# Gemini AI
VITE_GEMINI_API_KEY=your_gemini_api_key

# Firebase SDK Credentials
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Optional Google APIs
VITE_TRANSLATION_API_KEY=your_translation_api_key
VITE_MAPS_API_KEY=your_google_maps_api_key
VITE_NATURAL_LANGUAGE_API_KEY=your_natural_language_api_key
VITE_GA_MEASUREMENT_ID=your_ga_measurement_id
```
