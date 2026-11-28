# BreatheWise AI — REST API Documentation

Base URL: `http://localhost:3001/api` (proxied via `/api` in Vite dev server)

## Health

### `GET /api/health`
Returns server status and current mode (`demo` or `live`).

**Response (`200 OK`)**:
```json
{
  "status": "healthy",
  "service": "BreatheWise AI Server",
  "timestamp": "2026-11-25T00:00:00.000Z",
  "mode": "demo",
  "version": "1.0.0"
}
```

## Air Quality Intelligence

### `GET /api/aqi`
Query parameters:
- `city` (string, 2–100 alphabetic chars) OR `lat` (-90..90) and `lon` (-180..180)
- `standard` (optional): `india` | `epa`

**Errors**: `400` if coordinates or city are missing or invalid.

### `GET /api/aqi/demo-scenarios`
Lists available hackathon demo scenarios (`good`, `moderate`, `severe`, `indoor`).

### `GET /api/aqi/demo/:scenarioId`
Returns the full `AQIData` payload for the requested demo scenario, optionally converted to `?standard=india` or `?standard=epa`.

## AI Assistant & Modules (Rate limit: 20 req/min)

### `POST /api/ai/chat`
Body:
```json
{
  "message": "Is it safe to exercise outside today?",
  "aqiContext": { "...": "optional AQIData object" },
  "history": [{ "role": "user", "parts": "..." }]
}
```
Returns structured JSON `{ success: true, data: { message, recommendations, disclaimer, isDemo } }`.

### `POST /api/ai/indoor-advice`
Body: `{ aqiContext, roomType, concerns }`

### `POST /api/ai/family-protection`
Body: `{ aqiContext, ageGroups: string[], concerns }`

### `POST /api/ai/green-lifestyle`
Body: `{ aqiContext, currentHabits, goals }`

## Daily Routine Planner

### `POST /api/routine/generate`
Body:
```json
{
  "aqiContext": null,
  "preferences": {
    "commute": "Metro/Train",
    "workSchedule": "9 AM – 5 PM",
    "exerciseHabits": "Evening walk",
    "householdSize": "2–4 people",
    "ageGroups": ["Adults (18–60)"]
  }
}
```

## Pollution Impact Simulator

### `POST /api/simulator/calculate`
Body: `{ distanceKm, vehicleType, daysPerWeek, fuelEfficiency?, passengers? }`
Valid `vehicleType`: `car_petrol`, `car_diesel`, `motorcycle`, `bus`, `metro`, `bicycle`, `walking`, `ev`, `carpool`.

### `POST /api/simulator/compare`
Body: `{ current: EmissionsInput, alternative: EmissionsInput }`
Returns daily/weekly/monthly/yearly emissions for both modes, savings, percent reduction, tree absorption equivalent, methodology, assumptions, and AQI distinction disclaimer.
