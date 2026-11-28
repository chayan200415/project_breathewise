# Security & Accessibility Checklist

## Security Controls Implemented

- **Secret Isolation**: `GEMINI_API_KEY` and `OPENWEATHER_API_KEY` are loaded exclusively on the Express backend via `dotenv` and never bundled into `client/`.
- **Environment Templates**: `.env.example` and `server/.env.example` contain placeholders only.
- **HTTP Security Headers**: `helmet` configures Content Security Policy (`defaultSrc: ["'self'"]`, explicit `connectSrc` allowlist), `X-Content-Type-Options: nosniff`, and frame protections.
- **CORS Restriction**: Origin restricted to `process.env.CORS_ORIGIN || 'http://localhost:5173'`, methods limited to `GET` and `POST`.
- **Rate Limiting**: Global `/api/` limit (`100` requests per 15 min) + stricter `/api/ai/` limit (`20` requests per minute).
- **Input Validation & Sanitization**:
  - `requestValidator` trims body strings and escapes query parameters via `validator`.
  - Coordinates validated (`-90..90` lat, `-180..180` lon); city names validated against alphabetic pattern (`2..100` chars).
  - Simulator validates `vehicleType` allowlist, `distanceKm` (`0.1..500`), and `daysPerWeek` (`1..7`).
  - AI chat enforces string type and `<= 2000` character limit.
  - Express JSON body limit capped at `10kb`.
- **Safe Error Handling**: Centralized `errorHandler` hides stack traces in production and returns sanitized operational errors.
- **Privacy**: No sensitive medical data is collected; user profile preferences remain in browser `localStorage`.

## Accessibility (WCAG 2.2 AA) Controls Implemented

- **Skip Navigation**: `.skip-link` (`Skip to main content`) targets `#main-content` (`tabIndex={-1}`).
- **Semantic Landmarks & Headings**: `<header>`, `<nav aria-label="Main navigation">`, `<main>`, `<footer role="contentinfo">`, `<section aria-labelledby=...>`, single `<h1>` per page.
- **Non-Color Indicators**: Pollution severity always pairs color with text badges (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`, `Hazardous`) and icons.
- **Screen Reader Support**:
  - Charts include `.sr-only` descriptive summaries (`<p className="sr-only">`).
  - Live chat log uses `role="log" aria-live="polite"`.
  - Loading skeletons use `role="status" aria-label="Loading content"`.
  - Error states use `role="alert"`.
- **Keyboard & Focus**: Visible `:focus-visible` `2px` emerald outline across interactive elements; `aria-pressed` on toggle buttons; `aria-expanded` on mobile menu toggle.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables non-essential animations and smooth scrolling in `client/src/index.css`.
