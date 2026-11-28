/**
 * Routine Planner Routes
 * Endpoints for personalized daily routine generation
 */
import { Router } from 'express';
import { generateRoutinePlan } from '../services/geminiService.js';
import { ApiError } from '../middleware/errorHandler.js';
import type { AQIData } from '../types/aqi.js';

export const routineRoutes = Router();

/** POST /api/routine/generate */
routineRoutes.post('/generate', async (req, res, next) => {
  try {
    const { aqiContext, preferences } = req.body;

    if (!preferences || typeof preferences !== 'object') {
      throw new ApiError('Preferences object is required.', 400);
    }

    const { commute, workSchedule, exerciseHabits, householdSize, ageGroups } = preferences;

    const response = await generateRoutinePlan(
      aqiContext as AQIData | null,
      {
        commute: commute || 'car',
        workSchedule: workSchedule || '9 AM to 6 PM',
        exerciseHabits: exerciseHabits || 'moderate',
        householdSize: householdSize || '2-4 people',
        ageGroups: Array.isArray(ageGroups) ? ageGroups : ['adults'],
      }
    );

    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
});

