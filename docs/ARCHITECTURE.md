# BreatheWise AI — System Architecture

## Overview

BreatheWise AI is a full-stack environmental intelligence platform structured into two decoupled TypeScript packages:

- **`client/`**: React 19 + Vite 8 + Tailwind CSS v4 SPA featuring lazy-loaded route modules, Framer Motion transitions, Recharts visualizations, and WCAG 2.2 AA accessibility patterns.
- **`server/`**: Express.js REST API acting as a secure gateway to Google Gemini AI, OpenAQ v3, and OpenWeatherMap, with input validation, rate limiting, response caching, and deterministic Demo Mode fallback.

## Component Diagram

```
┌───────────────────────────┐        HTTPS / Vite Proxy        ┌─────────────────────────────┐
│     React SPA (client)    │ ───────────────────────────────► │   Express API (server)      │
│                           │                                  │                             │
│ - Landing & 9 App Modules │                                  │ - Helmet + CORS + RateLimit │
│ - AQIContext State        │                                  │ - Request Sanitization      │
│ - Recharts Visualizations │                                  │ - /api/aqi  (OpenAQ + Cache)│
│ - LocalStorage Settings   │                                  │ - /api/ai   (Gemini AI)     │
└───────────────────────────┘                                  │ - /api/routine              │
                                                               │ - /api/simulator            │
                                                               └───────┬───────────────┬─────┘
                                                                       │               │
                                                        ┌──────────────▼──┐     ┌──────▼──────────┐
                                                        │ Google Gemini   │     │ OpenAQ v3 &     │
                                                        │ (gemini-2.0-    │     │ OpenWeatherMap  │
                                                        │  flash)         │     │ (with 5m cache) │
                                                        └─────────────────┘     └─────────────────┘
```

## Key Architectural Decisions

1. **Zero Secret Exposure**: All API keys (`GEMINI_API_KEY`, `OPENWEATHER_API_KEY`) reside strictly in server environment variables; the frontend only talks to `/api/*`.
2. **Dual AQI Standard Engine**: Both `US EPA` and `India NAQI (CPCB)` breakpoints and category definitions are supported in `server/src/services/aqiService.ts` and `client/src/utils/aqi.ts`. Indian locations default to `India NAQI` and users can toggle standards live.
3. **Honest Fallback & Demo Isolation**: Whenever `DEMO_MODE=true` or external services are unreachable, responses carry `isDemo: true` and explicit non-live labels (`DemoBanner`). Live stations without historical/forecast series display explicit unavailability rather than fabricated charts.
4. **Code Splitting & Caching**: All 10 frontend pages use `React.lazy` + `Suspense`, city searches are debounced (`500ms`), and backend OpenAQ/Weather queries use a 5-minute in-memory TTL cache.
