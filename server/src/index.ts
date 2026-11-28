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
      connectSrc: ["'self'", 'https://api.openaq.org', 'https://api.openweathermap.org'],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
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
<head><meta charset="UTF-8"><title>BreatheWise AI</title></head>
<body style="font-family:sans-serif;text-align:center;padding:40px;">
  <h1 style="color:#059669;">🌿 BreatheWise AI Server Online</h1>
  <p><a href="http://localhost:5173" style="color:#059669;font-weight:bold;font-size:18px;">Open Web App on Port 5173 &rarr;</a></p>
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

