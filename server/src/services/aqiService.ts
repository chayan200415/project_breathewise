/**
 * AQI Service
 * Fetches air quality data from OpenAQ API and weather data from OpenWeatherMap
 * Includes in-memory TTL caching and Indian NAQI calculation support
 * Falls back to demo data when APIs are unavailable
 */
import type { AQIData, AQIStandard } from '../types/aqi.js';
import { getAQICategory, getIndiaAQICategory } from '../types/aqi.js';
import { getDemoAQI } from './demoData.js';

const OPENAQ_BASE = 'https://api.openaq.org/v3';
const WEATHER_BASE = 'https://api.openweathermap.org/data/2.5';

// In-memory TTL cache (5 minutes) to prevent redundant external API calls
const CACHE_TTL_MS = 5 * 60 * 1000;
const aqiCache = new Map<string, { data: AQIData; expiresAt: number }>();

export function clearAQICache(): void {
  aqiCache.clear();
}

/** Fetch AQI from OpenAQ v3 API */
async function fetchOpenAQ(lat: number, lon: number): Promise<Partial<AQIData> | null> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (process.env.OPENAQ_API_KEY && process.env.OPENAQ_API_KEY !== 'your_openaq_api_key_here') {
      headers['X-API-Key'] = process.env.OPENAQ_API_KEY;
    }

    const url = `${OPENAQ_BASE}/locations?coordinates=${lat},${lon}&radius=25000&limit=1`;
    const resp = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) return null;

    const data = await resp.json();
    if (!data.results?.length) return null;

    const location = data.results[0];
    const measurements: Record<string, { value: number; unit: string }> = {};

    const measUrl = `${OPENAQ_BASE}/locations/${location.id}/measurements?limit=10`;
    const measResp = await fetch(measUrl, {
      headers,
      signal: AbortSignal.timeout(8000),
    });

    if (measResp.ok) {
      const measData = await measResp.json();
      for (const m of measData.results || []) {
        const paramName = m.parameter?.name?.toLowerCase();
        if (paramName && m.value != null) {
          measurements[paramName] = { value: m.value, unit: m.unit || 'µg/m³' };
        }
      }
    }

    return {
      pollutants: {
        pm25:
          measurements['pm25'] || measurements['pm2.5']
            ? {
                value: (measurements['pm25'] || measurements['pm2.5']).value,
                unit: 'µg/m³',
                description: 'Fine particulate matter smaller than 2.5 micrometers that penetrates deep into lungs',
              }
            : undefined,
        pm10: measurements['pm10']
          ? {
              value: measurements['pm10'].value,
              unit: 'µg/m³',
              description: 'Inhalable particulate matter smaller than 10 micrometers from dust and smoke',
            }
          : undefined,
        no2: measurements['no2']
          ? {
              value: measurements['no2'].value,
              unit: 'µg/m³',
              description: 'Nitrogen dioxide from vehicle exhaust and power plants',
            }
          : undefined,
        so2: measurements['so2']
          ? {
              value: measurements['so2'].value,
              unit: 'µg/m³',
              description: 'Sulfur dioxide from fossil fuel combustion and industrial processes',
            }
          : undefined,
        co: measurements['co']
          ? {
              value: measurements['co'].value,
              unit: 'mg/m³',
              description: 'Carbon monoxide from incomplete combustion in engines and stoves',
            }
          : undefined,
        o3: measurements['o3']
          ? {
              value: measurements['o3'].value,
              unit: 'µg/m³',
              description: 'Ground-level ozone formed by sunlight reacting with vehicle/industrial emissions',
            }
          : undefined,
      },
      location: {
        city: location.name || 'Unknown',
        country: location.country?.name || 'Unknown',
        coordinates: { lat, lon },
      },
      timestamp: new Date().toISOString(),
      source: 'OpenAQ v3',
      isDemo: false,
    };
  } catch (err) {
    console.error('[AQI] OpenAQ fetch error:', (err as Error).message);
    return null;
  }
}

/** Fetch weather data from OpenWeatherMap */
async function fetchWeather(lat: number, lon: number): Promise<AQIData['weather'] | null> {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === 'your_openweather_api_key_here') return null;

  try {
    const url = `${WEATHER_BASE}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!resp.ok) return null;

    const data = await resp.json();
    return {
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6),
      description: data.weather?.[0]?.description || 'Unknown',
    };
  } catch {
    return null;
  }
}

/** Fetch live weather from Open-Meteo free endpoint */
async function fetchOpenMeteoWeather(lat: number, lon: number): Promise<AQIData['weather'] | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data.current) return null;
    return {
      temperature: Math.round(data.current.temperature_2m),
      humidity: Math.round(data.current.relative_humidity_2m),
      windSpeed: Math.round(data.current.wind_speed_10m),
      description: 'Live Meteorological Conditions',
    };
  } catch {
    return null;
  }
}

/** Fetch live air quality from Open-Meteo API (free, global, no API key required) */
async function fetchOpenMeteoAirQuality(
  lat: number,
  lon: number,
  city?: string
): Promise<Partial<AQIData> | null> {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi&hourly=pm2_5,pm10,us_aqi&forecast_days=2`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data.current) return null;

    const curr = data.current;
    const hourly = data.hourly || {};

    const historical: Array<{ time: string; aqi: number; pm25: number }> = [];
    const forecast: Array<{ time: string; aqi: number; pm25: number }> = [];

    if (Array.isArray(hourly.time)) {
      const nowIdx = hourly.time.findIndex((t: string) => t >= curr.time);
      const startIdx = Math.max(0, (nowIdx !== -1 ? nowIdx : 0) - 6);
      for (let i = startIdx; i < (nowIdx !== -1 ? nowIdx : startIdx + 6); i++) {
        if (hourly.time[i]) {
          const timeStr = hourly.time[i].split('T')[1] || hourly.time[i];
          historical.push({
            time: timeStr.slice(0, 5),
            aqi: hourly.us_aqi?.[i] ?? Math.round(hourly.pm2_5?.[i] ?? 0),
            pm25: Math.round(hourly.pm2_5?.[i] ?? 0),
          });
        }
      }
      for (let i = 1; i <= 4; i++) {
        const nextIdx = (nowIdx !== -1 ? nowIdx : 0) + i * 3;
        if (hourly.time[nextIdx]) {
          forecast.push({
            time: `+${i * 3}h`,
            aqi: hourly.us_aqi?.[nextIdx] ?? Math.round(hourly.pm2_5?.[nextIdx] ?? 0),
            pm25: Math.round(hourly.pm2_5?.[nextIdx] ?? 0),
          });
        }
      }
    }

    return {
      pollutants: {
        pm25: {
          value: Math.round(curr.pm2_5),
          unit: 'µg/m³',
          description: 'Fine particulate matter smaller than 2.5 micrometers that penetrates deep into lungs',
        },
        pm10: {
          value: Math.round(curr.pm10),
          unit: 'µg/m³',
          description: 'Inhalable particulate matter smaller than 10 micrometers from dust and smoke',
        },
        no2: {
          value: Math.round(curr.nitrogen_dioxide),
          unit: 'µg/m³',
          description: 'Nitrogen dioxide from vehicle exhaust and power plants',
        },
        so2: {
          value: Math.round(curr.sulphur_dioxide),
          unit: 'µg/m³',
          description: 'Sulfur dioxide from fossil fuel combustion and industrial processes',
        },
        co: {
          value: Number(((curr.carbon_monoxide || 0) / 1000).toFixed(1)),
          unit: 'mg/m³',
          description: 'Carbon monoxide from incomplete combustion in engines and stoves',
        },
        o3: {
          value: Math.round(curr.ozone),
          unit: 'µg/m³',
          description: 'Ground-level ozone formed by sunlight reacting with vehicle/industrial emissions',
        },
      },
      location: {
        city: city || 'Live Sensor Grid',
        country: 'Live Air Quality Network',
        coordinates: { lat, lon },
      },
      historical: historical.length ? historical : undefined,
      forecast: forecast.length ? forecast : undefined,
      timestamp: new Date().toISOString(),
      source: 'Live Air Quality Network (Open-Meteo)',
      isDemo: false,
    };
  } catch (err) {
    console.error('[AQI] Open-Meteo fetch error:', (err as Error).message);
    return null;
  }
}

/** Calculate US EPA AQI from PM2.5 (µg/m³) */
export function calculateAQIFromPM25(pm25: number): number {
  const breakpoints = [
    { cLow: 0, cHigh: 12.0, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },
    { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 },
  ];

  for (const bp of breakpoints) {
    if (pm25 >= bp.cLow && pm25 <= bp.cHigh) {
      return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow);
    }
  }
  return pm25 > 500 ? 500 : 0;
}

/** Calculate Indian CPCB National AQI from PM2.5 (µg/m³) */
export function calculateIndiaNAQIFromPM25(pm25: number): number {
  const breakpoints = [
    { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
    { cLow: 30.1, cHigh: 60, iLow: 51, iHigh: 100 },
    { cLow: 60.1, cHigh: 90, iLow: 101, iHigh: 200 },
    { cLow: 90.1, cHigh: 120, iLow: 201, iHigh: 300 },
    { cLow: 120.1, cHigh: 250, iLow: 301, iHigh: 400 },
    { cLow: 250.1, cHigh: 500, iLow: 401, iHigh: 500 },
  ];

  for (const bp of breakpoints) {
    if (pm25 >= bp.cLow && pm25 <= bp.cHigh) {
      return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow);
    }
  }
  return pm25 > 500 ? 500 : 0;
}

/** Apply preferred or country-appropriate AQI standard */
export function applyAQIStandard(data: AQIData, requestedStandard?: 'epa' | 'india'): AQIData {
  const pm25 = data.pollutants.pm25?.value;
  const indiaAqi = pm25 != null ? calculateIndiaNAQIFromPM25(pm25) : data.indiaAqi ?? data.aqi;
  const indiaCat = getIndiaAQICategory(indiaAqi);
  const isIndia =
    requestedStandard === 'india' ||
    (!requestedStandard && data.location.country.toLowerCase().includes('india'));

  if (isIndia) {
    const standard: AQIStandard = 'India NAQI';
    return {
      ...data,
      aqi: indiaAqi,
      category: indiaCat.label,
      standard,
      indiaAqi,
      indiaCategory: indiaCat.label,
    };
  }

  const epaAqi = pm25 != null ? calculateAQIFromPM25(pm25) : data.aqi;
  const epaCat = getAQICategory(epaAqi);
  return {
    ...data,
    aqi: epaAqi,
    category: epaCat.label,
    standard: 'US EPA',
    indiaAqi,
    indiaCategory: indiaCat.label,
  };
}

/** Main function: get AQI data for coordinates/city, with caching and demo fallback */
export async function getAQIData(
  lat: number,
  lon: number,
  city?: string,
  standard?: 'epa' | 'india'
): Promise<AQIData> {
  const isDemo = process.env.DEMO_MODE === 'true';

  if (isDemo) {
    return applyAQIStandard(getDemoAQI(city), standard);
  }

  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)},${city || ''},${standard || 'auto'}`;
  const cached = aqiCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  let [aqiData, weather] = await Promise.all([fetchOpenAQ(lat, lon), fetchWeather(lat, lon)]);

  if (!aqiData) {
    aqiData = await fetchOpenMeteoAirQuality(lat, lon, city);
  }

  if (!weather) {
    weather = await fetchOpenMeteoWeather(lat, lon);
  }

  if (!aqiData) {
    const demo = getDemoAQI(city);
    demo.source = 'Demo Data (Live data unavailable)';
    return applyAQIStandard(demo, standard);
  }

  const pm25Value = aqiData.pollutants?.pm25?.value;
  const aqi = pm25Value != null ? calculateAQIFromPM25(pm25Value) : 0;
  const category = getAQICategory(aqi);

  const result = applyAQIStandard(
    {
      aqi,
      category: category.label,
      standard: 'US EPA',
      dominantPollutant: 'PM2.5',
      pollutants: aqiData.pollutants || {},
      location: aqiData.location || { city: city || 'Unknown', country: 'Unknown' },
      weather: weather || undefined,
      timestamp: aqiData.timestamp || new Date().toISOString(),
      source: aqiData.source || 'OpenAQ v3',
      isDemo: false,
    },
    standard
  );

  aqiCache.set(cacheKey, { data: result, expiresAt: Date.now() + CACHE_TTL_MS });
  return result;
}
