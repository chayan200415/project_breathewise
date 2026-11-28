/**
 * Simulator Routes
 * Endpoints for the What-If Pollution Impact Simulator
 */
import { Router } from 'express';
import { calculateEmissions, compareEmissions } from '../utils/emissions.js';
import { ApiError } from '../middleware/errorHandler.js';
import type { EmissionsInput } from '../utils/emissions.js';

export const simulatorRoutes = Router();

const VALID_VEHICLE_TYPES = ['car_petrol', 'car_diesel', 'motorcycle', 'bus', 'metro', 'bicycle', 'walking', 'ev', 'carpool'];

function validateEmissionsInput(input: unknown): EmissionsInput {
  if (!input || typeof input !== 'object') {
    throw new ApiError('Input must be an object.', 400);
  }

  const data = input as Record<string, unknown>;

  const distanceKm = Number(data.distanceKm);
  if (isNaN(distanceKm) || distanceKm < 0.1 || distanceKm > 500) {
    throw new ApiError('Distance must be between 0.1 and 500 km.', 400);
  }

  const vehicleType = String(data.vehicleType);
  if (!VALID_VEHICLE_TYPES.includes(vehicleType)) {
    throw new ApiError(`Vehicle type must be one of: ${VALID_VEHICLE_TYPES.join(', ')}`, 400);
  }

  const daysPerWeek = Number(data.daysPerWeek);
  if (isNaN(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7) {
    throw new ApiError('Days per week must be between 1 and 7.', 400);
  }

  return {
    distanceKm,
    vehicleType: vehicleType as EmissionsInput['vehicleType'],
    fuelEfficiency: data.fuelEfficiency ? Number(data.fuelEfficiency) : undefined,
    daysPerWeek,
    passengers: data.passengers ? Number(data.passengers) : undefined,
  };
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

