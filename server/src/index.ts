/**
 * BreatheWise AI - Server Entry Point
 * Express server with Gemini AI integration for air quality assistance
 */
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import { errorHandler } from './middleware/errorHandler.js';
import { requestValidator } from './middleware/requestValidator.js';
import { aqiRoutes } from './routes/aqi.js';
import { aiRoutes } from './routes/ai.js';
import { routineRoutes } from './routes/routine.js';
import { simulatorRoutes } from './routes/simulator.js';
import { healthRoutes } from './routes/health.js';

const clientDist = path.resolve(__dirname, '../../client/dist');

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: [
        "'self'",
        'https://api.openaq.org',
        'https://api.openweathermap.org',
        'https://air-quality-api.open-meteo.com',
        'https://api.open-meteo.com',
        'https://geocoding-api.open-meteo.com',
      ],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS (supports comma-separated allowed origins)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Stricter rate limit for AI endpoints
const aiLimiter = rateLimit({
  windowMs: 60000,
  max: 20,
  message: { error: 'AI request limit reached. Please wait a moment.' },
});
app.use('/api/ai/', aiLimiter);

// Body parsing
app.use(express.json({ limit: '10kb' }));

// Request validation
app.use(requestValidator);

// Static files from built client (if present)
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
}

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/aqi', aqiRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/routine', routineRoutes);
app.use('/api/simulator', simulatorRoutes);

// Fallback to client SPA for any non-API GET request
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  const indexHtml = path.join(clientDist, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BreatheWise AI - API Server</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #1e293b; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
    .card { background: white; padding: 36px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.06); max-width: 520px; width: 100%; text-align: center; border: 1px solid #e2e8f0; }
    .badge { display: inline-flex; align-items: center; gap: 8px; background: #ecfdf5; color: #065f46; padding: 6px 16px; border-radius: 9999px; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
    h1 { color: #0f172a; font-size: 26px; margin: 0 0 10px; }
    p { color: #64748b; line-height: 1.6; font-size: 15px; margin: 0 0 24px; }
    .links { display: flex; flex-direction: column; gap: 10px; text-align: left; background: #f1f5f9; padding: 16px; border-radius: 12px; margin-bottom: 24px; }
    .links a { color: #059669; text-decoration: none; font-weight: 500; font-size: 14px; }
    .links a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge"><span class="dot"></span> BreatheWise AI Server is Live</div>
    <h1>🌿 BreatheWise AI Backend</h1>
    <p>The backend API server and Gemini AI services are deployed and healthy!</p>
    <div class="links">
      <div><strong>Active Endpoints:</strong></div>
      <div>&bull; <a href="/api/health">/api/health</a> &mdash; System Status &amp; Mode</div>
      <div>&bull; <a href="/api/aqi?city=Delhi">/api/aqi?city=Delhi</a> &mdash; Live AQI Data</div>
      <div>&bull; <a href="/api/aqi/demo-scenarios">/api/aqi/demo-scenarios</a> &mdash; Scenarios</div>
    </div>
  </div>
</body>
</html>`);
});

// Error handler (must be last)
app.use(errorHandler);

if (!process.env.VITEST && !process.env.VERCEL) {
  app.listen(PORT, () => {
    const mode = process.env.DEMO_MODE === 'true' ? 'DEMO' : 'LIVE';
    console.log(`🌿 BreatheWise AI Server running on port ${PORT} [${mode} mode]`);
  });
}

export default app;

