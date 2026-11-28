/**
 * BreatheWise AI - Shared TypeScript Types
 */

export interface PollutantData {
  value: number;
  unit: string;
  description: string;
}

export interface AQITrendPoint {
  time: string;
  aqi: number;
  pm25?: number;
}

export type AQIStandard = 'US EPA' | 'India NAQI';

export interface AQIData {
  aqi: number;
  category: string;
  standard?: AQIStandard;
  indiaAqi?: number;
  indiaCategory?: string;
  dominantPollutant: string;
  pollutants: {
    pm25?: PollutantData;
    pm10?: PollutantData;
    no2?: PollutantData;
    so2?: PollutantData;
    co?: PollutantData;
    o3?: PollutantData;
  };
  location: {
    city: string;
    country: string;
    coordinates?: { lat: number; lon: number };
  };
  weather?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    description: string;
  };
  historical?: AQITrendPoint[];
  forecast?: AQITrendPoint[];
  timestamp: string;
  source: string;
  isDemo: boolean;
}

export interface AQICategory {
  range: [number, number];
  label: string;
  color: string;
  textColor: string;
  healthImplication: string;
  cautionaryStatement: string;
}

export interface AIResponse {
  message: string;
  recommendations?: Recommendation[];
  disclaimer?: string;
  isDemo?: boolean;
}

export interface Recommendation {
  action: string;
  reason: string;
  when: string;
  benefit: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendations?: Recommendation[];
  disclaimer?: string;
  timestamp: Date;
  isDemo?: boolean;
}

export interface EmissionsInput {
  distanceKm: number;
  vehicleType: 'car_petrol' | 'car_diesel' | 'motorcycle' | 'bus' | 'metro' | 'bicycle' | 'walking' | 'ev' | 'carpool';
  fuelEfficiency?: number;
  daysPerWeek: number;
  passengers?: number;
}

export interface EmissionsResult {
  dailyEmissionsKg: number;
  weeklyEmissionsKg: number;
  monthlyEmissionsKg: number;
  yearlyEmissionsKg: number;
  assumptions: string[];
  methodology: string;
}

export interface ComparisonResult {
  current: EmissionsResult;
  alternative: EmissionsResult;
  savedDailyKg: number;
  savedWeeklyKg: number;
  savedMonthlyKg: number;
  savedYearlyKg: number;
  percentReduction: number;
  equivalents: {
    treesEquivalent: number;
    description: string;
  };
  disclaimer: string;
}

export interface RoutinePreferences {
  commute: string;
  workSchedule: string;
  exerciseHabits: string;
  householdSize: string;
  ageGroups: string[];
}

export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  city: string;
  aqi: number;
  category: string;
}

export interface UserProfile {
  name: string;
  location: string;
  householdMembers: string[];
  commuteMethod: string;
  notifications: boolean;
}

