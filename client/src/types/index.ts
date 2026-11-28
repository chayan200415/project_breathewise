/**
 * BreatheWise AI — Shared TypeScript Types
 *
 * This module defines the data contracts used throughout the frontend application.
 * Keep these in sync with the server-side types in `server/src/types/aqi.ts`.
 *
 * @module types
 */

/** Measurement value and metadata for a single pollutant. */
export interface PollutantData {
  /** Numeric concentration value. */
  value: number;
  /** Measurement unit, e.g. `'µg/m³'` or `'mg/m³'`. */
  unit: string;
  /** Human-readable description of the pollutant and its health effects. */
  description: string;
}

/** A single data point for AQI trend charts (historical or forecast). */
export interface AQITrendPoint {
  /** Time label, e.g. `'08:00'` or `'+3h'`. */
  time: string;
  /** AQI value at this point. */
  aqi: number;
  /** Optional PM2.5 concentration at this point. */
  pm25?: number;
}

/** The two supported AQI classification standards. */
export type AQIStandard = 'US EPA' | 'India NAQI';

/** Complete air quality data snapshot for a location. */
export interface AQIData {
  /** Computed AQI value under the active standard. */
  aqi: number;
  /** Human-readable category label, e.g. `'Good'`, `'Unhealthy'`. */
  category: string;
  /** Which AQI standard was used for classification. */
  standard?: AQIStandard;
  /** AQI under the India NAQI standard (always populated when available). */
  indiaAqi?: number;
  /** India NAQI category label. */
  indiaCategory?: string;
  /** Name of the pollutant driving the AQI value, e.g. `'PM2.5'`. */
  dominantPollutant: string;
  /** Individual pollutant measurements; some may be absent for a given source. */
  pollutants: {
    pm25?: PollutantData;
    pm10?: PollutantData;
    no2?: PollutantData;
    so2?: PollutantData;
    co?: PollutantData;
    o3?: PollutantData;
  };
  /** Location metadata. */
  location: {
    city: string;
    country: string;
    coordinates?: { lat: number; lon: number };
  };
  /** Current weather conditions (if available from Open-Meteo or OpenWeatherMap). */
  weather?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    description: string;
  };
  /** Past hourly AQI readings for trend charts. */
  historical?: AQITrendPoint[];
  /** Short-term AQI forecast points. */
  forecast?: AQITrendPoint[];
  /** ISO-8601 timestamp of the data snapshot. */
  timestamp: string;
  /** Data source attribution, e.g. `'Live Air Quality Network (Open-Meteo)'`. */
  source: string;
  /** Whether this is demo/sample data (must be shown with a DemoBanner). */
  isDemo: boolean;
}

/** AQI category metadata used for classification and display. */
export interface AQICategory {
  /** Inclusive AQI range for this category, e.g. `[0, 50]`. */
  range: [number, number];
  /** Human-readable label, e.g. `'Good'`. */
  label: string;
  /** Background / accent color (hex). */
  color: string;
  /** Text color (hex) for contrast against the category color. */
  textColor: string;
  /** Health implication statement from EPA / CPCB. */
  healthImplication: string;
  /** Cautionary action statement. */
  cautionaryStatement: string;
}

/** Structured response from the Gemini AI service. */
export interface AIResponse {
  /** Main text response from the AI. */
  message: string;
  /** Optional list of actionable recommendations. */
  recommendations?: Recommendation[];
  /** Optional health or data disclaimer. */
  disclaimer?: string;
  /** Whether the response came from demo fallback (no API key). */
  isDemo?: boolean;
}

/** A single AI-generated actionable recommendation. */
export interface Recommendation {
  /** Short description of the recommended action. */
  action: string;
  /** Explanation of why this action is recommended. */
  reason: string;
  /** When to take this action, e.g. `'Before any outdoor activity'`. */
  when: string;
  /** Expected health or environmental benefit. */
  benefit: string;
  /** Confidence level based on data availability. */
  confidence: 'high' | 'medium' | 'low';
}

/** A message in the AI chat conversation. */
export interface ChatMessage {
  /** Unique identifier for React list keys. */
  id: string;
  /** Message author. */
  role: 'user' | 'assistant';
  /** Message text content. */
  content: string;
  /** Attached AI recommendations (assistant messages only). */
  recommendations?: Recommendation[];
  /** Health disclaimer (assistant messages only). */
  disclaimer?: string;
  /** When the message was created. */
  timestamp: Date;
  /** Whether this was a demo-mode response. */
  isDemo?: boolean;
}

/** Input parameters for the emissions calculator. */
export interface EmissionsInput {
  /** One-way commute distance in kilometres. */
  distanceKm: number;
  /** Transport mode identifier. */
  vehicleType: 'car_petrol' | 'car_diesel' | 'motorcycle' | 'bus' | 'metro' | 'bicycle' | 'walking' | 'ev' | 'carpool';
  /** Optional fuel efficiency override in km/L (cars only). */
  fuelEfficiency?: number;
  /** Number of commuting days per week (1–7). */
  daysPerWeek: number;
  /** Number of passengers sharing the ride (carpool only). */
  passengers?: number;
}

/** Calculated emissions output for a single transport mode. */
export interface EmissionsResult {
  dailyEmissionsKg: number;
  weeklyEmissionsKg: number;
  monthlyEmissionsKg: number;
  yearlyEmissionsKg: number;
  /** Textual list of assumptions used in the calculation. */
  assumptions: string[];
  /** Description of the calculation methodology. */
  methodology: string;
}

/** Side-by-side comparison of two transport modes. */
export interface ComparisonResult {
  current: EmissionsResult;
  alternative: EmissionsResult;
  savedDailyKg: number;
  savedWeeklyKg: number;
  savedMonthlyKg: number;
  savedYearlyKg: number;
  /** Percentage reduction in yearly emissions. */
  percentReduction: number;
  /** Trees-equivalent CO₂ offset. */
  equivalents: {
    treesEquivalent: number;
    description: string;
  };
  /** Important disclaimer about personal vs. city-wide impact. */
  disclaimer: string;
}

/** User preferences for the AI routine planner. */
export interface RoutinePreferences {
  commute: string;
  workSchedule: string;
  exerciseHabits: string;
  householdSize: string;
  ageGroups: string[];
}

/** Summary of a demo AQI scenario (used in scenario selector). */
export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  city: string;
  aqi: number;
  category: string;
}

/** Persisted user profile settings. */
export interface UserProfile {
  name: string;
  location: string;
  householdMembers: string[];
  commuteMethod: string;
  notifications: boolean;
}

