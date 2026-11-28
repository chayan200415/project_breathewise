/**
 * Gemini AI Service
 * Handles all Gemini API interactions for the BreatheWise AI assistant
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AQIData } from '../types/aqi.js';

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI | null {
  if (genAI) return genAI;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') return null;
  genAI = new GoogleGenerativeAI(apiKey);
  return genAI;
}

const SYSTEM_INSTRUCTION = `You are BreatheWise AI, an expert environmental health assistant specializing in air quality, pollution, and sustainable living.

RULES:
1. Always provide practical, actionable advice grounded in environmental science.
2. Never diagnose or treat medical conditions. Recommend consulting healthcare professionals for health concerns.
3. When discussing air quality, refer to actual data provided in the context. Never fabricate AQI measurements.
4. If data is unavailable, say so honestly rather than guessing.
5. Explain the reasoning behind every recommendation.
6. Include appropriate health disclaimers when discussing pollution health effects.
7. Personalize advice based on the user's location, lifestyle, and household composition when provided.
8. Be concise but thorough. Use bullet points for clarity.
9. Always respond in valid JSON format matching the requested schema.
10. Personal emissions reductions do not directly translate to measurable citywide AQI changes — be clear about this distinction.`;

export interface ChatMessage {
  role: 'user' | 'model';
  parts: string;
}

export interface AIResponse {
  message: string;
  recommendations?: Array<{
    action: string;
    reason: string;
    when: string;
    benefit: string;
    confidence: string;
  }>;
  disclaimer?: string;
  isDemo?: boolean;
}

const CANDIDATE_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-flash-latest',
];

async function callGemini(
  ai: GoogleGenerativeAI,
  prompt: string,
  history: Array<{ role: string; parts: Array<{ text: string }> }> = []
): Promise<string> {
  let lastErr: unknown;
  for (const modelName of CANDIDATE_MODELS) {
    try {
      const model = ai.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
      });
      if (history.length > 0) {
        const chat = model.startChat({ history });
        const res = await chat.sendMessage(prompt);
        return res.response.text();
      } else {
        const res = await model.generateContent(prompt);
        return res.response.text();
      }
    } catch (err) {
      lastErr = err;
      console.warn(`[AI] Model ${modelName} unavailable, attempting next candidate...`);
    }
  }
  throw lastErr;
}

/** Chat with Gemini about air quality */
export async function chatWithAI(
  userMessage: string,
  aqiContext: AQIData | null,
  conversationHistory: ChatMessage[] = []
): Promise<AIResponse> {
  const ai = getGenAI();
  if (!ai) {
    return getDemoChatResponse(userMessage, aqiContext);
  }

  try {
    const contextPrompt = aqiContext
      ? `\n\nCurrent Air Quality Context:\n- Location: ${aqiContext.location.city}, ${aqiContext.location.country}\n- AQI: ${aqiContext.aqi} (${aqiContext.category})\n- PM2.5: ${aqiContext.pollutants.pm25?.value ?? 'N/A'} ${aqiContext.pollutants.pm25?.unit ?? ''}\n- PM10: ${aqiContext.pollutants.pm10?.value ?? 'N/A'}\n- Temperature: ${aqiContext.weather?.temperature ?? 'N/A'}°C\n- Humidity: ${aqiContext.weather?.humidity ?? 'N/A'}%\n- Data source: ${aqiContext.source}${aqiContext.isDemo ? ' (DEMO DATA - not live)' : ''}\n`
      : '\n\nNo current air quality data available.\n';

    const fullPrompt = `${contextPrompt}

User question: ${userMessage}

Respond in this JSON format:
{
  "message": "Your helpful response here",
  "recommendations": [
    {
      "action": "What to do",
      "reason": "Why it matters",
      "when": "When to do it",
      "benefit": "Expected benefit",
      "confidence": "high/medium/low based on data availability"
    }
  ],
  "disclaimer": "Any health or data disclaimers"
}`;

    const history = conversationHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.parts }],
    }));

    const responseText = await callGemini(ai, fullPrompt, history);

    // Parse JSON from response
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return { ...parsed, isDemo: false };
      }
    } catch {
      // If JSON parsing fails, return as plain message
    }

    return {
      message: responseText,
      disclaimer: 'This is general environmental guidance. Consult healthcare professionals for medical advice.',
      isDemo: false,
    };
  } catch (err) {
    console.error('[AI] Gemini error:', (err as Error).message);
    return {
      message: 'I apologize, but I am temporarily unable to process your request. Please try again in a moment.',
      disclaimer: 'AI service temporarily unavailable.',
      isDemo: false,
    };
  }
}

/** Generate a daily routine plan */
export async function generateRoutinePlan(
  aqiContext: AQIData | null,
  preferences: {
    commute: string;
    workSchedule: string;
    exerciseHabits: string;
    householdSize: string;
    ageGroups: string[];
  }
): Promise<AIResponse> {
  const ai = getGenAI();
  if (!ai) {
    return getDemoRoutineResponse(aqiContext);
  }

  try {
    const prompt = `Generate a personalized daily routine plan for someone living in ${aqiContext?.location.city || 'an urban area'} with current AQI of ${aqiContext?.aqi || 'unknown'} (${aqiContext?.category || 'unknown category'}).

User preferences:
- Commute: ${preferences.commute}
- Work schedule: ${preferences.workSchedule}
- Exercise habits: ${preferences.exerciseHabits}
- Household size: ${preferences.householdSize}
- Age groups in household: ${preferences.ageGroups.join(', ')}

Current conditions:
- PM2.5: ${aqiContext?.pollutants.pm25?.value ?? 'N/A'} µg/m³
- Temperature: ${aqiContext?.weather?.temperature ?? 'N/A'}°C
${aqiContext?.isDemo ? '- NOTE: Using demo data, not live measurements' : ''}

Respond in JSON:
{
  "message": "Brief overview of the plan",
  "recommendations": [
    {
      "action": "Specific activity or action",
      "reason": "Why this is recommended given current conditions",
      "when": "Time of day (e.g., '6:00 AM - 7:00 AM')",
      "benefit": "Health or environmental benefit",
      "confidence": "high/medium/low"
    }
  ],
  "disclaimer": "Health and data disclaimers"
}

Include sections for: Morning routine, Commute, Work/School hours, Afternoon, Exercise, Evening, Bedtime.
Each recommendation should adapt to the current air quality level.`;

    const responseText = await callGemini(ai, prompt);

    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return { ...JSON.parse(jsonMatch[0]), isDemo: false };
      }
    } catch {
      // Fall through
    }

    return { message: responseText, isDemo: false };
  } catch (err) {
    console.error('[AI] Routine generation error:', (err as Error).message);
    return getDemoRoutineResponse(aqiContext);
  }
}

/** Demo chat response when Gemini API is unavailable */
function getDemoChatResponse(question: string, aqiContext: AQIData | null = null): AIResponse {
  const q = question.toLowerCase();
  const city = aqiContext?.location.city || 'your area';
  const aqi = aqiContext?.aqi;
  const aqiLabel = aqi != null ? `${aqi} (${aqiContext?.category})` : 'not currently measured';

  if (q.includes('exercise') || q.includes('outdoor')) {
    const isUnsafe = aqi != null && aqi > 150;
    return {
      message: `For ${city} (AQI ${aqiLabel}), ${isUnsafe ? 'outdoor exercise is strongly discouraged right now.' : 'here are my recommendations for outdoor exercise:'}`,
      recommendations: [
        {
          action: 'Check AQI before exercising outdoors',
          reason: 'Air quality varies throughout the day. Early morning or after rain often has better air quality.',
          when: 'Before any outdoor activity',
          benefit: 'Reduces exposure to harmful pollutants during physical activity when breathing rate increases',
          confidence: 'high',
        },
        {
          action: 'Consider indoor exercise alternatives when AQI exceeds 100',
          reason: 'Moderate to unhealthy air quality significantly increases pollutant intake during exercise.',
          when: 'When AQI is above 100',
          benefit: 'Maintains fitness routine while protecting respiratory health',
          confidence: 'high',
        },
        {
          action: 'If exercising outdoors, choose routes away from heavy traffic',
          reason: 'Roadside pollution can be 2-3x higher than a few hundred meters away.',
          when: 'During any outdoor exercise',
          benefit: 'Reduces exposure to vehicle exhaust and particulate matter',
          confidence: 'medium',
        },
      ],
      disclaimer: 'This is general guidance. Consult a healthcare professional for personalized exercise advice, especially if you have respiratory conditions. [Demo Mode — AI-generated responses are unavailable without a Gemini API key]',
      isDemo: true,
    };
  }

  if (q.includes('indoor') || q.includes('window') || q.includes('ventilat')) {
    return {
      message: 'Here are practical steps to improve your indoor air quality:',
      recommendations: [
        {
          action: 'Keep windows closed when outdoor AQI exceeds 150',
          reason: 'Opening windows during high pollution allows outdoor pollutants inside, which can take hours to clear.',
          when: 'During high pollution episodes',
          benefit: 'Prevents indoor PM2.5 from rising to outdoor levels',
          confidence: 'high',
        },
        {
          action: 'Use a HEPA air purifier sized for your room',
          reason: 'HEPA filters capture 99.97% of particles 0.3 microns and larger, including PM2.5.',
          when: 'Continuously during pollution season',
          benefit: 'Can reduce indoor PM2.5 by 50-80%',
          confidence: 'high',
        },
        {
          action: 'Ventilate briefly when outdoor AQI drops below 100',
          reason: 'Indoor air can become stale without ventilation, accumulating CO2 and VOCs from indoor sources.',
          when: 'During low-pollution windows, typically early morning after rain',
          benefit: 'Refreshes indoor air while minimizing pollution intake',
          confidence: 'medium',
        },
      ],
      disclaimer: 'Note: Houseplants alone cannot substitute for proper air filtration. While some studies suggest plants can filter certain VOCs, their effect on particulate matter is negligible at typical home quantities. [Demo Mode]',
      isDemo: true,
    };
  }

  // Default response
  return {
    message: 'Thank you for your question about air quality. Here are some key recommendations:',
    recommendations: [
      {
        action: 'Monitor local AQI daily using reliable sources',
        reason: 'Understanding current air quality helps you make informed decisions about outdoor activities and ventilation.',
        when: 'Every morning and before outdoor activities',
        benefit: 'Enables proactive health protection based on actual conditions',
        confidence: 'high',
      },
      {
        action: 'Create an indoor clean-air space with HEPA filtration',
        reason: 'During severe pollution episodes, having at least one room with filtered air provides respiratory relief.',
        when: 'Set up before pollution season; maintain year-round',
        benefit: 'Provides a safe breathing environment during hazardous conditions',
        confidence: 'high',
      },
      {
        action: 'Consider your commute and transportation choices',
        reason: 'Vehicles are a major source of urban air pollution. Reducing car use helps both personal exposure and community air quality.',
        when: 'Daily planning',
        benefit: 'Reduces personal pollution exposure and community emissions',
        confidence: 'medium',
      },
    ],
    disclaimer: 'This is general environmental guidance, not medical advice. For health concerns related to air pollution, consult a healthcare professional. [Demo Mode — Connect a Gemini API key for personalized AI responses]',
    isDemo: true,
  };
}

/** Demo routine response */
function getDemoRoutineResponse(aqiContext: AQIData | null): AIResponse {
  const aqi = aqiContext?.aqi || 100;
  const isHigh = aqi > 150;

  return {
    message: `Here's a sample daily routine adapted for ${isHigh ? 'high' : 'moderate'} pollution conditions (AQI ~${aqi}):`,
    recommendations: [
      {
        action: isHigh ? 'Keep windows closed in the morning' : 'Brief ventilation in early morning',
        reason: isHigh ? 'Morning smog tends to be heaviest due to thermal inversions' : 'Early morning typically has lower pollution levels',
        when: '6:00 AM - 7:00 AM',
        benefit: 'Starts the day with better indoor air quality',
        confidence: 'medium',
      },
      {
        action: isHigh ? 'Use public transit or carpool' : 'Consider cycling if AQI is below 100',
        reason: 'Reducing vehicle emissions helps community air quality',
        when: '8:00 AM - 9:00 AM (commute)',
        benefit: `Reduces personal emissions by approximately ${isHigh ? '2.3' : '1.5'} kg CO₂ per trip vs. driving alone`,
        confidence: 'medium',
      },
      {
        action: isHigh ? 'Indoor exercise only' : 'Outdoor exercise away from traffic',
        reason: `Current AQI of ${aqi} ${isHigh ? 'makes outdoor exercise risky' : 'is acceptable for moderate outdoor activity'}`,
        when: isHigh ? 'Any time, indoors' : '5:00 PM - 6:30 PM',
        benefit: 'Maintains physical health while managing pollution exposure',
        confidence: 'medium',
      },
      {
        action: 'Use exhaust fan while cooking, avoid frying without ventilation',
        reason: 'Cooking, especially frying and grilling, generates significant indoor PM2.5',
        when: '7:00 PM - 8:00 PM (dinner preparation)',
        benefit: 'Prevents indoor PM2.5 spikes of 100-300 µg/m³ during cooking',
        confidence: 'high',
      },
      {
        action: 'Run HEPA air purifier in bedroom before sleep',
        reason: 'Clean air during sleep (7-8 hours) significantly reduces daily pollution exposure',
        when: '9:00 PM onwards',
        benefit: 'Improves sleep quality and reduces overnight pollutant exposure',
        confidence: 'high',
      },
    ],
    disclaimer: 'This is a sample routine for demonstration purposes. With a Gemini API key configured, routines will be personalized based on your specific preferences and real-time conditions. [Demo Mode]',
    isDemo: true,
  };
}

