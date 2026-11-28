/**
 * Health Routes
 * Server health check endpoint
 */
import { Router } from 'express';

export const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'BreatheWise AI Server',
    timestamp: new Date().toISOString(),
    mode: process.env.DEMO_MODE === 'true' ? 'demo' : 'live',
    version: '1.0.0',
  });
});

