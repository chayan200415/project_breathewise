/**
 * API Service — Centralised HTTP client for all BreatheWise backend endpoints.
 *
 * Uses Axios with:
 * - Relative `/api` base URL (works with Vite dev proxy and production same-origin)
 * - 15-second timeout
 * - Response interceptor for consistent error messages
 *
 * @module api
 */
import axios from 'axios';
import type { AQIData, AIResponse, ComparisonResult, EmissionsInput, EmissionsResult, RoutinePreferences, DemoScenario } from '../types';

/** Base URL for backend API calls (defaults to relative `/api` proxy/same-origin). */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/** Pre-configured Axios instance pointed at the BreatheWise backend API. */
const api = axios.create({
  baseURL: API_BASE_URL,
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

// ─── AQI endpoints ──────────────────────────────────────────────────

/** Fetch current AQI data by coordinates, city name, or both. */
export async function fetchAQI(params: { lat?: number; lon?: number; city?: string; standard?: 'epa' | 'india' }): Promise<AQIData> {
  const { data } = await api.get('/aqi', { params });
  return data.data;
}

/** Retrieve the list of available demo AQI scenarios. */
export async function fetchDemoScenarios(): Promise<DemoScenario[]> {
  const { data } = await api.get('/aqi/demo-scenarios');
  return data.scenarios;
}

/** Fetch AQI data for a specific demo scenario by ID. */
export async function fetchDemoAQI(scenarioId: string, standard?: 'epa' | 'india'): Promise<AQIData> {
  const { data } = await api.get(`/aqi/demo/${scenarioId}`, { params: standard ? { standard } : undefined });
  return data.data;
}

// ─── AI chat endpoints ──────────────────────────────────────────────

/** Send a message to the Gemini-powered AI assistant. */
export async function sendChatMessage(
  message: string,
  aqiContext: AQIData | null,
  history: Array<{ role: string; parts: string }>
): Promise<AIResponse> {
  const { data } = await api.post('/ai/chat', { message, aqiContext, history });
  return data.data;
}

/** Request AI-generated indoor air quality advice for a specific room type. */
export async function getIndoorAdvice(
  aqiContext: AQIData | null,
  roomType: string,
  concerns?: string
): Promise<AIResponse> {
  const { data } = await api.post('/ai/indoor-advice', { aqiContext, roomType, concerns });
  return data.data;
}

/** Request AI-generated family protection recommendations by age group. */
export async function getFamilyProtection(
  aqiContext: AQIData | null,
  ageGroups: string[],
  concerns?: string
): Promise<AIResponse> {
  const { data } = await api.post('/ai/family-protection', { aqiContext, ageGroups, concerns });
  return data.data;
}

/** Request AI-generated sustainable lifestyle recommendations. */
export async function getGreenLifestyle(
  aqiContext: AQIData | null,
  currentHabits?: string,
  goals?: string
): Promise<AIResponse> {
  const { data } = await api.post('/ai/green-lifestyle', { aqiContext, currentHabits, goals });
  return data.data;
}

// ─── Routine endpoints ──────────────────────────────────────────────

/** Generate an AI-powered daily routine plan adapted to current AQI conditions. */
export async function generateRoutine(
  aqiContext: AQIData | null,
  preferences: RoutinePreferences
): Promise<AIResponse> {
  const { data } = await api.post('/routine/generate', { aqiContext, preferences });
  return data.data;
}

// ─── Simulator endpoints ────────────────────────────────────────────

/** Calculate CO₂ emissions for a single transport mode. */
export async function calculateEmissions(input: EmissionsInput): Promise<EmissionsResult> {
  const { data } = await api.post('/simulator/calculate', input);
  return data.data;
}

/** Compare CO₂ emissions between two transport modes. */
export async function compareEmissions(
  current: EmissionsInput,
  alternative: EmissionsInput
): Promise<ComparisonResult> {
  const { data } = await api.post('/simulator/compare', { current, alternative });
  return data.data;
}

