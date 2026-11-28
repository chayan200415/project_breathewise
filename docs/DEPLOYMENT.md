# BreatheWise AI — Deployment Guide

## 1. Frontend Deployment (Vercel)

A `vercel.json` configuration is included at the repository root.

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Vercel automatically uses `vercel.json`:
   - **Build Command**: `cd client && npm install --legacy-peer-deps && npm run build`
   - **Output Directory**: `client/dist`
   - **SPA Rewrite**: All routes rewrite to `/index.html`
4. Configure API proxying (either via Vercel rewrites pointing `/api/(.*)` to your deployed backend URL, or by setting `axios` `baseURL` to `import.meta.env.VITE_API_BASE_URL`).

## 2. Backend Deployment (Render / Railway / Cloud Run)

1. Root directory: `server/`
2. Build command: `npm install && npm run build`
3. Start command: `npm start` (`node dist/index.js`)
4. Required Environment Variables:
   - `NODE_ENV=production`
   - `PORT=3001` (or platform-assigned `PORT`)
   - `CORS_ORIGIN=https://your-vercel-domain.vercel.app`
   - `GEMINI_API_KEY=<your-google-gemini-api-key>`
   - `OPENWEATHER_API_KEY=<your-openweather-api-key>` (optional)
   - `DEMO_MODE=false` (or `true` for API-key-free judge evaluation)
   - `RATE_LIMIT_WINDOW_MS=900000`
   - `RATE_LIMIT_MAX_REQUESTS=100`

## 3. Production Security Checklist Before Go-Live

- Ensure `CORS_ORIGIN` is restricted to the exact HTTPS frontend origin.
- Verify `NODE_ENV=production` so detailed error messages are suppressed.
- Confirm `.env` files are never committed (`.gitignore` excludes `.env*` except `.env.example`).
