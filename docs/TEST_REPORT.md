# BreatheWise AI — Test Execution Report

**Date**: 2026-11-25  
**Environment**: Windows, Node.js v24.15.0, TypeScript, Vitest, React Testing Library, Supertest

## Summary

| Suite | Command | Files | Passed | Failed | Status |
|-------|---------|-------|--------|--------|--------|
| Server TypeScript Build | `npm run build` (`tsc`) | — | — | 0 | **PASS** |
| Server Unit & Integration | `npm test` (`vitest run`) | 2 | 41 | 0 | **PASS** |
| Client Linter | `npm run lint` (`oxlint`) | 29 | — | 0 (0 warnings) | **PASS** |
| Client TypeScript & Bundle | `npm run build` (`tsc -b && vite build`) | 3058 modules | — | 0 | **PASS** |
| Client Unit & Component | `npm test` (`vitest run`) | 2 | 26 | 0 | **PASS** |
| Live Server HTTP Smoke Check | `node dist/index.js` + `Invoke-RestMethod` | 4 endpoints | 4 | 0 | **PASS** |

**Total Automated Tests Passed**: **67 / 67** (0 skipped, 0 failed)

## Detailed Breakdown

### 1. Server Tests (`server/`)
- **`tests/server.test.ts` (30 tests)**:
  - US EPA AQI classification (Good through Hazardous, boundary checks 0/50/51/100/101/600)
  - PM2.5 to US EPA AQI breakpoint calculation
  - India NAQI (CPCB) PM2.5 breakpoint calculation, category classification (`Good` through `Severe`), continuous `0–500` range coverage, and `applyAQIStandard` switching
  - Emissions calculation (`car_petrol`, `bus`, `bicycle`, `walking`, custom `fuelEfficiency`)
  - Emissions comparison (`car_petrol` vs `metro`, zero-savings edge case, AQI distinction disclaimer)
  - Demo scenarios integrity (`good`, `moderate`, `severe`, `indoor`, `isDemo` flags)
- **`tests/api.test.ts` (11 Supertest integration tests)**:
  - `GET /api/health` status and Helmet security headers (`x-content-type-options`, `x-frame-options`)
  - `GET /api/aqi/demo-scenarios` and `GET /api/aqi/demo/:scenarioId` with `standard=india` and `standard=epa`
  - `404` safe error handling without stack trace exposure
  - `400` validation errors on missing parameters / invalid coordinates
  - `GET /api/aqi?city=Delhi`
  - `POST /api/ai/chat` structured JSON recommendations + validation for empty/oversized (`>2000` chars) payloads
  - `POST /api/routine/generate` adapted schedule generation
  - `POST /api/simulator/compare` and `POST /api/simulator/calculate` validation bounds

### 2. Client Tests (`client/`)
- **`src/tests/utils.test.ts` (19 tests)**:
  - AQI category classification, icons, timestamp formatting (including invalid date guard), unique ID generation, debounce
- **`src/tests/components.test.tsx` (7 React Testing Library tests)**:
  - `Button`, `DemoBanner`, `ErrorState` rendering and click handlers
  - `LandingPage` hero and primary CTA link
  - `DashboardPage` demo AQI loading, city display, searchbox, and `India NAQI` standard toggle state
  - `AssistantPage` message submission and structured recommendation card rendering
  - `SimulatorPage` emissions comparison execution and methodology disclaimer rendering

### 3. Live Server HTTP Smoke Verification
Executed against compiled `server/dist/index.js` in Demo Mode:
- `GET /api/health` -> `healthy` (`demo` mode)
- `GET /api/aqi?city=Delhi&standard=india` -> `Delhi=429 [India NAQI]`
- `POST /api/ai/chat` -> returned 3 structured recommendations
- `POST /api/simulator/compare` (15 km petrol car vs metro, 5 days/week) -> `92%` reduction
