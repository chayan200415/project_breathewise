/**
 * Routine Planner Routes
 * Endpoints for personalized daily routine generation with Zod validation.
 */
import { Router } from 'express';
import { z } from 'zod';
import { generateRoutinePlan } from '../services/geminiService.js';
import { ApiError } from '../middleware/errorHandler.js';
import type { AQIData } from '../types/aqi.js';

export const routineRoutes = Router();

const routineSchema = z.object({
  aqiContext: z.unknown().nullable().optional(),
  preferences: z.object(
    {
      commute: z.string().max(100).optional(),
      workSchedule: z.string().max(100).optional(),
      exerciseHabits: z.string().max(100).optional(),
      householdSize: z.string().max(50).optional(),
      ageGroups: z.array(z.string().max(80)).optional(),
    },
    { required_error: 'Preferences object is required.' }
  ),
});

/** POST /api/routine/generate */
routineRoutes.post('/generate', async (req, res, next) => {
  try {
    const parsed = routineSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message || 'Preferences object is required.', 400);
    }

    const { aqiContext, preferences } = parsed.data;
    const response = await generateRoutinePlan((aqiContext ?? null) as AQIData | null, {
      commute: preferences.commute || 'car',
      workSchedule: preferences.workSchedule || '9 AM to 6 PM',
      exerciseHabits: preferences.exerciseHabits || 'moderate',
      householdSize: preferences.householdSize || '2-4 people',
      ageGroups: Array.isArray(preferences.ageGroups) ? preferences.ageGroups : ['adults'],
    });

    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
});

