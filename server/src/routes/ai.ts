/**
 * AI Chat Routes
 * Endpoints for Gemini AI-powered assistance
 */
import { Router } from 'express';
import { chatWithAI, generateRoutinePlan } from '../services/geminiService.js';
import { ApiError } from '../middleware/errorHandler.js';
import type { AQIData } from '../types/aqi.js';

export const aiRoutes = Router();

/** POST /api/ai/chat */
aiRoutes.post('/chat', async (req, res, next) => {
  try {
    const { message, aqiContext, history } = req.body;

    if (!message || typeof message !== 'string') {
      throw new ApiError('Message is required and must be a string.', 400);
    }

    if (message.length > 2000) {
      throw new ApiError('Message is too long. Maximum 2000 characters.', 400);
    }

    const response = await chatWithAI(
      message,
      aqiContext as AQIData | null,
      Array.isArray(history) ? history.slice(-10) : []
    );

    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
});

/** POST /api/ai/indoor-advice */
aiRoutes.post('/indoor-advice', async (req, res, next) => {
  try {
    const { aqiContext, roomType, concerns } = req.body;

    const prompt = `Provide detailed indoor air quality advice for a ${roomType || 'living room'}.
${concerns ? `Specific concerns: ${concerns}` : ''}

Include advice on:
1. Ventilation strategy based on current outdoor AQI
2. Air purifier recommendations (HEPA filter sizing)
3. Humidity management
4. Cooking smoke reduction
5. Indoor pollution sources to avoid
6. Room-specific improvements

Important: Do NOT suggest that houseplants can replace proper air filtration. While some studies show plants may filter certain VOCs in lab conditions, their real-world impact on PM2.5 is negligible.`;

    const response = await chatWithAI(prompt, aqiContext as AQIData | null);
    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
});

/** POST /api/ai/family-protection */
aiRoutes.post('/family-protection', async (req, res, next) => {
  try {
    const { aqiContext, ageGroups, concerns } = req.body;

    if (!Array.isArray(ageGroups) || ageGroups.length === 0) {
      throw new ApiError('Please provide at least one age group.', 400);
    }

    const prompt = `Provide family protection recommendations for a household with: ${ageGroups.join(', ')}.
${concerns ? `Specific concerns: ${concerns}` : ''}

For each age group, provide:
1. General precautions appropriate for their age
2. Indoor protection measures
3. Outdoor activity guidance
4. Emergency protocol for severe pollution days
5. Daily routine adjustments

Never collect or reference specific medical conditions. Use general age-appropriate guidance.
Remind users to consult healthcare providers for personalized medical advice.`;

    const response = await chatWithAI(prompt, aqiContext as AQIData | null);
    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
});

/** POST /api/ai/green-lifestyle */
aiRoutes.post('/green-lifestyle', async (req, res, next) => {
  try {
    const { aqiContext, currentHabits, goals } = req.body;

    const prompt = `Provide sustainable lifestyle recommendations.
Current habits: ${currentHabits || 'Not specified'}
Goals: ${goals || 'Reduce environmental footprint'}

Include:
1. Transportation alternatives (public transit, cycling when AQI permits, carpooling)
2. Energy efficiency improvements
3. Waste reduction strategies
4. Weekly environmental challenge suggestion
5. Estimated emissions reduction with transparent assumptions

Be clear that personal emission reductions contribute to collective improvement but do not directly create measurable changes in local AQI readings.`;

    const response = await chatWithAI(prompt, aqiContext as AQIData | null);
    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
});

