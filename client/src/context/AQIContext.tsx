/**
 * AQI Context — Global air quality state management.
 *
 * Provides a React context containing:
 * - Current AQI data (`aqiData`), loading/error state, demo scenario list
 * - Fetch helpers: `fetchByLocation`, `fetchByCity`, `loadDemoScenario`
 * - AQI standard toggle (`standard`: `'epa'` | `'india'`)
 *
 * Wrap the application tree with `<AQIProvider>` and consume with `useAQI()`.
 *
 * @module AQIContext
 */
import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { AQIData, DemoScenario } from '../types';
import { fetchAQI, fetchDemoAQI, fetchDemoScenarios } from '../services/api';

/** Shape of the AQI context value returned by {@link useAQI}. */
export interface AQIContextType {
  aqiData: AQIData | null;
  loading: boolean;
  error: string | null;
  demoScenarios: DemoScenario[];
  activeScenario: string | null;
  standard: 'epa' | 'india';
  setStandard: (std: 'epa' | 'india') => void;
  fetchByLocation: (lat: number, lon: number, stdOverride?: 'epa' | 'india') => Promise<void>;
  fetchByCity: (city: string, stdOverride?: 'epa' | 'india') => Promise<void>;
  loadDemoScenario: (scenarioId: string, stdOverride?: 'epa' | 'india') => Promise<void>;
  loadDemoScenarios: () => Promise<void>;
  clearError: () => void;
}

const AQIContext = createContext<AQIContextType | null>(null);

export function AQIProvider({ children }: { children: ReactNode }) {
  const [aqiData, setAqiData] = useState<AQIData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoScenarios, setDemoScenarios] = useState<DemoScenario[]>([]);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [standard, setStandardState] = useState<'epa' | 'india'>(() => {
    try {
      const saved = localStorage.getItem('breathewise-profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.aqiStandard === 'India NAQI') return 'india';
      }
    } catch {
      // Ignore storage read error
    }
    return 'india';
  });

  const fetchByLocation = useCallback(async (lat: number, lon: number, stdOverride?: 'epa' | 'india') => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAQI({ lat, lon, standard: stdOverride ?? standard });
      setAqiData(data);
      setActiveScenario(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [standard]);

  const fetchByCity = useCallback(async (city: string, stdOverride?: 'epa' | 'india') => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAQI({ city, standard: stdOverride ?? standard });
      setAqiData(data);
      setActiveScenario(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [standard]);

  const loadDemoScenario = useCallback(async (scenarioId: string, stdOverride?: 'epa' | 'india') => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDemoAQI(scenarioId, stdOverride ?? standard);
      setAqiData(data);
      setActiveScenario(scenarioId);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [standard]);

  const setStandard = useCallback((std: 'epa' | 'india') => {
    setStandardState(std);
    if (activeScenario) {
      void loadDemoScenario(activeScenario, std);
    } else if (aqiData?.location.city) {
      void fetchByCity(aqiData.location.city, std);
    }
  }, [activeScenario, aqiData, loadDemoScenario, fetchByCity]);

  const loadDemoScenarios = useCallback(async () => {
    try {
      const scenarios = await fetchDemoScenarios();
      setDemoScenarios(scenarios);
    } catch {
      // Silently fail — demo scenarios are optional
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AQIContext.Provider
      value={{
        aqiData, loading, error, demoScenarios, activeScenario, standard, setStandard,
        fetchByLocation, fetchByCity, loadDemoScenario, loadDemoScenarios, clearError,
      }}
    >
      {children}
    </AQIContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useAQI(): AQIContextType {
  const context = useContext(AQIContext);
  if (!context) throw new Error('useAQI must be used within AQIProvider');
  return context;
}
