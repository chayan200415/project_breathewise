/**
 * API Service - Handles all backend communication
 */
import axios from 'axios';
import type { AQIData, AIResponse, ComparisonResult, EmissionsInput, EmissionsResult, RoutinePreferences, DemoScenario } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to the server. Please check your internet connection.');
    }
    throw new Error('An unexpected error occurred. Please try again.');
  }
);

// AQI endpoints
export async function fetchAQI(params: { lat?: number; lon?: number; city?: string; standard?: 'epa' | 'india' }): Promise<AQIData> {
  const { data } = await api.get('/aqi', { params });
  return data.data;
}

export async function fetchDemoScenarios(): Promise<DemoScenario[]> {
  const { data } = await api.get('/aqi/demo-scenarios');
  return data.scenarios;
}

export async function fetchDemoAQI(scenarioId: string, standard?: 'epa' | 'india'): Promise<AQIData> {
  const { data } = await api.get(`/aqi/demo/${scenarioId}`, { params: standard ? { standard } : undefined });
  return data.data;
}

// AI chat endpoints
export async function sendChatMessage(
  message: string,
  aqiContext: AQIData | null,
  history: Array<{ role: string; parts: string }>
): Promise<AIResponse> {
  const { data } = await api.post('/ai/chat', { message, aqiContext, history });
  return data.data;
}

export async function getIndoorAdvice(
  aqiContext: AQIData | null,
  roomType: string,
  concerns?: string
): Promise<AIResponse> {
  const { data } = await api.post('/ai/indoor-advice', { aqiContext, roomType, concerns });
  return data.data;
}

export async function getFamilyProtection(
  aqiContext: AQIData | null,
  ageGroups: string[],
  concerns?: string
): Promise<AIResponse> {
  const { data } = await api.post('/ai/family-protection', { aqiContext, ageGroups, concerns });
  return data.data;
}

export async function getGreenLifestyle(
  aqiContext: AQIData | null,
  currentHabits?: string,
  goals?: string
): Promise<AIResponse> {
  const { data } = await api.post('/ai/green-lifestyle', { aqiContext, currentHabits, goals });
  return data.data;
}

// Routine endpoints
export async function generateRoutine(
  aqiContext: AQIData | null,
  preferences: RoutinePreferences
): Promise<AIResponse> {
  const { data } = await api.post('/routine/generate', { aqiContext, preferences });
  return data.data;
}

// Simulator endpoints
export async function calculateEmissions(input: EmissionsInput): Promise<EmissionsResult> {
  const { data } = await api.post('/simulator/calculate', input);
  return data.data;
}

export async function compareEmissions(
  current: EmissionsInput,
  alternative: EmissionsInput
): Promise<ComparisonResult> {
  const { data } = await api.post('/simulator/compare', { current, alternative });
  return data.data;
}

