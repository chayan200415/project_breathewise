/**
 * AQI Types and Interfaces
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
  standard: AQIStandard;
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

export const AQI_CATEGORIES: AQICategory[] = [
  {
    range: [0, 50],
    label: 'Good',
    color: '#22c55e',
    textColor: '#15803d',
    healthImplication: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    cautionaryStatement: 'None.',
  },
  {
    range: [51, 100],
    label: 'Moderate',
    color: '#eab308',
    textColor: '#a16207',
    healthImplication: 'Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution.',
    cautionaryStatement: 'Unusually sensitive people should consider reducing prolonged outdoor exertion.',
  },
  {
    range: [101, 150],
    label: 'Unhealthy for Sensitive Groups',
    color: '#f97316',
    textColor: '#c2410c',
    healthImplication: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
    cautionaryStatement: 'People with respiratory or heart conditions, the elderly and children should limit prolonged outdoor exertion.',
  },
  {
    range: [151, 200],
    label: 'Unhealthy',
    color: '#ef4444',
    textColor: '#dc2626',
    healthImplication: 'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.',
    cautionaryStatement: 'People with respiratory or heart conditions, the elderly and children should avoid prolonged outdoor exertion; everyone else should limit prolonged outdoor exertion.',
  },
  {
    range: [201, 300],
    label: 'Very Unhealthy',
    color: '#a855f7',
    textColor: '#7e22ce',
    healthImplication: 'Health alert: The risk of health effects is increased for everyone.',
    cautionaryStatement: 'People with respiratory or heart conditions, the elderly and children should avoid any outdoor activity; everyone else should avoid prolonged outdoor exertion.',
  },
  {
    range: [301, 500],
    label: 'Hazardous',
    color: '#991b1b',
    textColor: '#7f1d1d',
    healthImplication: 'Health warning of emergency conditions: everyone is more likely to be affected.',
    cautionaryStatement: 'Everyone should avoid all outdoor physical activity.',
  },
];

export function getAQICategory(aqi: number): AQICategory {
  for (const cat of AQI_CATEGORIES) {
    if (aqi >= cat.range[0] && aqi <= cat.range[1]) return cat;
  }
  return AQI_CATEGORIES[AQI_CATEGORIES.length - 1];
}

/** Indian National AQI (CPCB) Categories */
export const INDIA_AQI_CATEGORIES: AQICategory[] = [
  {
    range: [0, 50],
    label: 'Good',
    color: '#22c55e',
    textColor: '#15803d',
    healthImplication: 'Minimal impact on health.',
    cautionaryStatement: 'None.',
  },
  {
    range: [51, 100],
    label: 'Satisfactory',
    color: '#a3e635',
    textColor: '#4d7c0f',
    healthImplication: 'Minor breathing discomfort to sensitive people.',
    cautionaryStatement: 'Sensitive people should reduce prolonged outdoor exertion.',
  },
  {
    range: [101, 200],
    label: 'Moderate',
    color: '#eab308',
    textColor: '#a16207',
    healthImplication: 'Breathing discomfort to people with lung disease, asthma, and heart disease.',
    cautionaryStatement: 'People with heart or lung disease should reduce prolonged outdoor exertion.',
  },
  {
    range: [201, 300],
    label: 'Poor',
    color: '#f97316',
    textColor: '#c2410c',
    healthImplication: 'Breathing discomfort to most people on prolonged exposure.',
    cautionaryStatement: 'People with heart or lung disease, older adults, and children should avoid prolonged outdoor exertion.',
  },
  {
    range: [301, 400],
    label: 'Very Poor',
    color: '#ef4444',
    textColor: '#dc2626',
    healthImplication: 'Respiratory illness on prolonged exposure.',
    cautionaryStatement: 'People with heart or lung disease, older adults, and children should avoid all outdoor activity. Everyone else should avoid prolonged outdoor exertion.',
  },
  {
    range: [401, 500],
    label: 'Severe',
    color: '#991b1b',
    textColor: '#7f1d1d',
    healthImplication: 'Affects healthy people and seriously impacts those with existing diseases.',
    cautionaryStatement: 'Everyone should avoid all outdoor physical activity.',
  },
];

export function getIndiaAQICategory(aqi: number): AQICategory {
  for (const cat of INDIA_AQI_CATEGORIES) {
    if (aqi >= cat.range[0] && aqi <= cat.range[1]) return cat;
  }
  return INDIA_AQI_CATEGORIES[INDIA_AQI_CATEGORIES.length - 1];
}
