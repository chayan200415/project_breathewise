/**
 * AQI Utility Functions
 *
 * Client-side helpers for AQI classification, formatting, and common utilities.
 * Uses the same EPA / India NAQI breakpoint tables as the server for consistency.
 *
 * @module aqi
 */
import type { AQICategory, AQIStandard } from '../types';

export const AQI_CATEGORIES: AQICategory[] = [
  {
    range: [0, 50], label: 'Good', color: '#22c55e', textColor: '#15803d',
    healthImplication: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    cautionaryStatement: 'None.',
  },
  {
    range: [51, 100], label: 'Moderate', color: '#eab308', textColor: '#a16207',
    healthImplication: 'Air quality is acceptable. Some pollutants may be a moderate health concern for a very small number of sensitive people.',
    cautionaryStatement: 'Unusually sensitive people should consider reducing prolonged outdoor exertion.',
  },
  {
    range: [101, 150], label: 'Unhealthy for Sensitive Groups', color: '#f97316', textColor: '#c2410c',
    healthImplication: 'Members of sensitive groups may experience health effects.',
    cautionaryStatement: 'People with respiratory or heart conditions, the elderly, and children should limit prolonged outdoor exertion.',
  },
  {
    range: [151, 200], label: 'Unhealthy', color: '#ef4444', textColor: '#dc2626',
    healthImplication: 'Some members of the general public may experience health effects.',
    cautionaryStatement: 'Everyone should limit prolonged outdoor exertion.',
  },
  {
    range: [201, 300], label: 'Very Unhealthy', color: '#a855f7', textColor: '#7e22ce',
    healthImplication: 'Health alert: The risk of health effects is increased for everyone.',
    cautionaryStatement: 'Everyone should avoid prolonged outdoor exertion.',
  },
  {
    range: [301, 500], label: 'Hazardous', color: '#991b1b', textColor: '#7f1d1d',
    healthImplication: 'Health warning of emergency conditions.',
    cautionaryStatement: 'Everyone should avoid all outdoor physical activity.',
  },
];

export const INDIA_AQI_CATEGORIES: AQICategory[] = [
  {
    range: [0, 50], label: 'Good', color: '#22c55e', textColor: '#15803d',
    healthImplication: 'Minimal impact on health.',
    cautionaryStatement: 'None.',
  },
  {
    range: [51, 100], label: 'Satisfactory', color: '#a3e635', textColor: '#4d7c0f',
    healthImplication: 'Minor breathing discomfort to sensitive people.',
    cautionaryStatement: 'Sensitive people should reduce prolonged outdoor exertion.',
  },
  {
    range: [101, 200], label: 'Moderate', color: '#eab308', textColor: '#a16207',
    healthImplication: 'Breathing discomfort to people with lung disease, asthma, and heart disease.',
    cautionaryStatement: 'People with heart or lung disease should reduce prolonged outdoor exertion.',
  },
  {
    range: [201, 300], label: 'Poor', color: '#f97316', textColor: '#c2410c',
    healthImplication: 'Breathing discomfort to most people on prolonged exposure.',
    cautionaryStatement: 'People with heart or lung disease, older adults, and children should avoid prolonged outdoor exertion.',
  },
  {
    range: [301, 400], label: 'Very Poor', color: '#ef4444', textColor: '#dc2626',
    healthImplication: 'Respiratory illness on prolonged exposure.',
    cautionaryStatement: 'People with heart or lung disease, older adults, and children should avoid all outdoor activity.',
  },
  {
    range: [401, 500], label: 'Severe', color: '#991b1b', textColor: '#7f1d1d',
    healthImplication: 'Affects healthy people and seriously impacts those with existing diseases.',
    cautionaryStatement: 'Everyone should avoid all outdoor physical activity.',
  },
];

/**
 * Look up the AQI category object for a given AQI value and standard.
 *
 * @param aqi - Numeric AQI value (0–500).
 * @param standard - Which scale to use: `'US EPA'` (default) or `'India NAQI'`.
 * @returns The matching {@link AQICategory} with label, color, and health text.
 */
export function getAQICategory(aqi: number, standard: AQIStandard = 'US EPA'): AQICategory {
  const categories = standard === 'India NAQI' ? INDIA_AQI_CATEGORIES : AQI_CATEGORIES;
  for (const cat of categories) {
    if (aqi >= cat.range[0] && aqi <= cat.range[1]) return cat;
  }
  const fallback = categories[categories.length - 1];
  if (!fallback) {
    throw new Error('AQI categories list cannot be empty');
  }
  return fallback;
}

/** Return a color-coded emoji circle for a given AQI value (accessible label is added by callers). */
export function getAQIIcon(aqi: number): string {
  if (aqi <= 50) return '🟢';
  if (aqi <= 100) return '🟡';
  if (aqi <= 150) return '🟠';
  if (aqi <= 200) return '🔴';
  if (aqi <= 300) return '🟣';
  return '⚫';
}

/** Format an ISO-8601 timestamp into a human-readable Indian-locale string. */
export function formatTimestamp(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'Unknown';
    return date.toLocaleString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return 'Unknown';
  }
}

/**
 * Debounce utility — delays invocation until `delay` ms after the last call.
 *
 * @param fn - The function to debounce.
 * @param delay - Milliseconds to wait after the last invocation.
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/** Generate a short unique ID suitable for React list keys and message identifiers. */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}
