/**
 * AQI Routes
 * Endpoints for air quality data retrieval
 */
import { Router } from 'express';
import { getAQIData, applyAQIStandard, geocodeCity } from '../services/aqiService.js';
import { validateCoordinates, validateLocation } from '../middleware/requestValidator.js';
import { ApiError } from '../middleware/errorHandler.js';
import { demoScenarios } from '../services/demoData.js';

export const aqiRoutes = Router();

function parseStandard(val: unknown): 'epa' | 'india' | undefined {
  if (val === 'india' || val === 'epa') return val;
  return undefined;
}

/** GET /api/aqi?lat=&lon=&city=&standard= */
aqiRoutes.get('/', async (req, res, next) => {
  try {
    const { lat, lon, city, standard } = req.query;

    let coords: { lat: number; lon: number } | null = null;

    if (lat !== undefined && lon !== undefined) {
      coords = validateCoordinates(lat, lon);
      if (!coords) {
        throw new ApiError('Invalid coordinates. Latitude must be -90 to 90, longitude -180 to 180.', 400);
      }
    }

    const validCity = city ? validateLocation(city) : null;
    if (city && !validCity) {
      throw new ApiError('Invalid city name. Must be 2-100 alphabetic characters.', 400);
    }

    if (!coords && !validCity) {
      throw new ApiError('Please provide coordinates (lat, lon) or a city name.', 400);
    }

    let resolvedCity = validCity || undefined;
    let resolvedCountry: string | undefined;

    if (!coords && validCity) {
      if (process.env.DEMO_MODE === 'true') {
        coords = { lat: 28.6139, lon: 77.209 };
      } else {
        const geocoded = await geocodeCity(validCity);
        if (!geocoded) {
          throw new ApiError(`City "${validCity}" could not be found. Please check spelling or use coordinates.`, 404);
        }
        coords = { lat: geocoded.lat, lon: geocoded.lon };
        resolvedCity = geocoded.name;
        resolvedCountry = geocoded.country;
      }
    }

    const data = await getAQIData(
      coords!.lat,
      coords!.lon,
      resolvedCity,
      parseStandard(standard),
      resolvedCountry
    );

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

/** GET /api/aqi/demo-scenarios */
aqiRoutes.get('/demo-scenarios', (_req, res) => {
  res.json({
    success: true,
    scenarios: demoScenarios.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      city: s.data.location.city,
      aqi: s.data.aqi,
      category: s.data.category,
    })),
  });
});

/** GET /api/aqi/demo/:scenarioId?standard= */
aqiRoutes.get('/demo/:scenarioId', (req, res, next) => {
  try {
    const scenario = demoScenarios.find((s) => s.id === req.params.scenarioId);
    if (!scenario) {
      throw new ApiError('Demo scenario not found.', 404);
    }
    const standard = parseStandard(req.query.standard);
    const data = applyAQIStandard(scenario.data, standard);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});
