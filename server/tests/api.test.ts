/**
 * Server Integration Tests - REST API endpoints via Supertest
 */
import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/index.js';
import { geocodeCity } from '../src/services/aqiService.js';

describe('API Integration Tests', () => {
  beforeAll(() => {
    process.env.DEMO_MODE = 'true';
  });

  it('GET /api/health returns healthy status and security headers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('BreatheWise AI Server');
    // Helmet security headers
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
  });

  it('GET /api/aqi/demo-scenarios lists all 4 demo scenarios', async () => {
    const res = await request(app).get('/api/aqi/demo-scenarios');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.scenarios).toHaveLength(4);
  });

  it('GET /api/aqi/demo/severe returns Delhi severe smog with India NAQI or US EPA', async () => {
    const resIndia = await request(app).get('/api/aqi/demo/severe?standard=india');
    expect(resIndia.status).toBe(200);
    expect(resIndia.body.data.location.city).toBe('Delhi');
    expect(resIndia.body.data.standard).toBe('India NAQI');
    expect(resIndia.body.data.isDemo).toBe(true);

    const resEpa = await request(app).get('/api/aqi/demo/severe?standard=epa');
    expect(resEpa.status).toBe(200);
    expect(resEpa.body.data.standard).toBe('US EPA');
  });

  it('GET /api/aqi/demo/unknown returns 404 safely without stack trace', async () => {
    const res = await request(app).get('/api/aqi/demo/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Demo scenario not found.');
    expect(res.body.stack).toBeUndefined();
  });

  it('GET /api/aqi returns 400 when missing params or invalid coords', async () => {
    const missing = await request(app).get('/api/aqi');
    expect(missing.status).toBe(400);

    const badCoords = await request(app).get('/api/aqi?lat=999&lon=77');
    expect(badCoords.status).toBe(400);
  });

  it('GET /api/aqi?city=Delhi returns Delhi demo data in demo mode', async () => {
    const res = await request(app).get('/api/aqi?city=Delhi');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.location.city).toBe('Delhi');
    expect(res.body.data.isDemo).toBe(true);
  });

  it('POST /api/ai/chat returns structured JSON recommendations', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .send({
        message: 'Is it safe to exercise outside today?',
        aqiContext: {
          aqi: 370,
          category: 'Hazardous',
          location: { city: 'Delhi', country: 'India' },
          pollutants: {},
          timestamp: new Date().toISOString(),
          source: 'Demo Data',
          isDemo: true,
        },
        history: [],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.message).toContain('Delhi');
    expect(Array.isArray(res.body.data.recommendations)).toBe(true);
    expect(res.body.data.disclaimer).toBeTruthy();
  });

  it('POST /api/ai/chat rejects invalid or oversized message', async () => {
    const emptyRes = await request(app).post('/api/ai/chat').send({});
    expect(emptyRes.status).toBe(400);

    const longRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'a'.repeat(2001) });
    expect(longRes.status).toBe(400);
  });

  it('POST /api/routine/generate returns adapted daily schedule', async () => {
    const res = await request(app)
      .post('/api/routine/generate')
      .send({
        aqiContext: null,
        preferences: {
          commute: 'Metro/Train',
          workSchedule: '9 AM – 5 PM',
          exerciseHabits: 'Morning outdoor run',
          householdSize: '2–4 people',
          ageGroups: ['Adults (18–60)'],
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.recommendations)).toBe(true);
    expect(res.body.data.recommendations.length).toBeGreaterThan(0);
  });

  it('POST /api/simulator/compare calculates savings and includes methodology disclaimer', async () => {
    const res = await request(app)
      .post('/api/simulator/compare')
      .send({
        current: { distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5 },
        alternative: { distanceKm: 15, vehicleType: 'metro', daysPerWeek: 5 },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.percentReduction).toBeGreaterThan(80);
    expect(res.body.data.savedYearlyKg).toBeGreaterThan(0);
    expect(res.body.data.disclaimer).toContain('do not directly translate');
  });

  it('POST /api/simulator/calculate validates vehicleType and distance bounds', async () => {
    const badVehicle = await request(app)
      .post('/api/simulator/calculate')
      .send({ distanceKm: 10, vehicleType: 'spaceship', daysPerWeek: 5 });
    expect(badVehicle.status).toBe(400);

    const badDist = await request(app)
      .post('/api/simulator/calculate')
      .send({ distanceKm: -5, vehicleType: 'bus', daysPerWeek: 5 });
    expect(badDist.status).toBe(400);
  });

  it('POST /api/ai/family-protection validates ageGroups array with Zod', async () => {
    const emptyGroups = await request(app)
      .post('/api/ai/family-protection')
      .send({ ageGroups: [] });
    expect(emptyGroups.status).toBe(400);

    const validRes = await request(app)
      .post('/api/ai/family-protection')
      .send({ ageGroups: ['Children (3–12 years)'], aqiContext: null });
    expect(validRes.status).toBe(200);
    expect(validRes.body.success).toBe(true);
    expect(Array.isArray(validRes.body.data.recommendations)).toBe(true);
  });

  it('POST /api/ai/indoor-advice and /api/ai/green-lifestyle return structured guidance', async () => {
    const indoorRes = await request(app)
      .post('/api/ai/indoor-advice')
      .send({ roomType: 'Bedroom', concerns: 'Ventilation' });
    expect(indoorRes.status).toBe(200);
    expect(indoorRes.body.success).toBe(true);
    expect(indoorRes.body.data.message).toBeTruthy();

    const lifestyleRes = await request(app)
      .post('/api/ai/green-lifestyle')
      .send({ currentHabits: 'Driving daily', goals: 'Reduce CO2' });
    expect(lifestyleRes.status).toBe(200);
    expect(lifestyleRes.body.success).toBe(true);
    expect(lifestyleRes.body.data.message).toBeTruthy();
  });

  it('POST /api/routine/generate rejects missing preferences object', async () => {
    const badRes = await request(app).post('/api/routine/generate').send({});
    expect(badRes.status).toBe(400);
  });

  it('geocodeCity resolves major Indian and global cities accurately', async () => {
    const mumbai = await geocodeCity('Mumbai');
    expect(mumbai).not.toBeNull();
    expect(mumbai!.lat).toBeCloseTo(19.07, 0);
    expect(mumbai!.country).toBe('India');

    const london = await geocodeCity('London');
    expect(london).not.toBeNull();
    expect(london!.country).toBe('United Kingdom');
  });
});
