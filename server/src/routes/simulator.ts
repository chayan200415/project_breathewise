/**
 * Simulator Routes
 * Endpoints for the What-If Pollution Impact Simulator with Zod validation.
 */
import { Router } from 'express';
import { z } from 'zod';
import { calculateEmissions, compareEmissions } from '../utils/emissions.js';
import { ApiError } from '../middleware/errorHandler.js';
import type { EmissionsInput } from '../utils/emissions.js';

export const simulatorRoutes = Router();

const VALID_VEHICLE_TYPES = ['car_petrol', 'car_diesel', 'motorcycle', 'bus', 'metro', 'bicycle', 'walking', 'ev', 'carpool'] as const;

const emissionsInputSchema = z.object({
  distanceKm: z.coerce
    .number()
    .min(0.1, 'Distance must be between 0.1 and 500 km.')
    .max(500, 'Distance must be between 0.1 and 500 km.'),
  vehicleType: z.enum(VALID_VEHICLE_TYPES, {
    errorMap: () => ({ message: `Vehicle type must be one of: ${VALID_VEHICLE_TYPES.join(', ')}` }),
  }),
  daysPerWeek: z.coerce
    .number()
    .min(1, 'Days per week must be between 1 and 7.')
    .max(7, 'Days per week must be between 1 and 7.'),
  fuelEfficiency: z.coerce.number().min(1).max(100).optional(),
  passengers: z.coerce.number().int().min(1).max(10).optional(),
});

function validateEmissionsInput(input: unknown): EmissionsInput {
  const parsed = emissionsInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiError(parsed.error.issues[0]?.message || 'Invalid emissions input.', 400);
  }
  return parsed.data;
}

/** POST /api/simulator/calculate */
simulatorRoutes.post('/calculate', (req, res, next) => {
  try {
    const input = validateEmissionsInput(req.body);
    const result = calculateEmissions(input);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

/** POST /api/simulator/compare */
simulatorRoutes.post('/compare', (req, res, next) => {
  try {
    const { current, alternative } = req.body;
    if (!current || !alternative) {
      throw new ApiError('Both current and alternative transport inputs are required.', 400);
    }

    const currentInput = validateEmissionsInput(current);
    const alternativeInput = validateEmissionsInput(alternative);
    const result = compareEmissions(currentInput, alternativeInput);

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

