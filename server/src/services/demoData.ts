/**
 * Demo Data Service
 * Provides realistic sample data for hackathon demonstrations
 * All demo data is clearly marked as non-live data
 */
import type { AQIData } from '../types/aqi.js';

export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  data: AQIData;
}

const baseTimestamp = () => new Date().toISOString();

export const demoScenarios: DemoScenario[] = [
  {
    id: 'good',
    name: 'Good Air Quality',
    description: 'A clear day with excellent air quality conditions',
    data: {
      aqi: 35,
      category: 'Good',
      standard: 'US EPA',
      indiaAqi: 14,
      indiaCategory: 'Good',
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: { value: 8.5, unit: 'µg/m³', description: 'Fine particulate matter smaller than 2.5 micrometers that penetrates deep into lungs' },
        pm10: { value: 20.3, unit: 'µg/m³', description: 'Inhalable particulate matter smaller than 10 micrometers from dust and smoke' },
        no2: { value: 15.2, unit: 'µg/m³', description: 'Nitrogen dioxide from vehicle exhaust and power plants' },
        so2: { value: 5.1, unit: 'µg/m³', description: 'Sulfur dioxide from fossil fuel combustion and industrial processes' },
        co: { value: 0.4, unit: 'mg/m³', description: 'Carbon monoxide from incomplete combustion in engines and stoves' },
        o3: { value: 45.0, unit: 'µg/m³', description: 'Ground-level ozone formed by sunlight reacting with vehicle/industrial emissions' },
      },
      location: { city: 'Shimla', country: 'India', coordinates: { lat: 31.1048, lon: 77.1734 } },
      weather: { temperature: 18, humidity: 45, windSpeed: 12, description: 'Clear sky' },
      historical: [
        { time: '00:00', aqi: 30, pm25: 7.2 },
        { time: '04:00', aqi: 28, pm25: 6.8 },
        { time: '08:00', aqi: 38, pm25: 9.1 },
        { time: '12:00', aqi: 35, pm25: 8.5 },
        { time: '16:00', aqi: 32, pm25: 7.8 },
        { time: '20:00', aqi: 36, pm25: 8.7 },
      ],
      forecast: [
        { time: '+3h', aqi: 33, pm25: 8.0 },
        { time: '+6h', aqi: 30, pm25: 7.3 },
        { time: '+9h', aqi: 34, pm25: 8.2 },
        { time: '+12h', aqi: 39, pm25: 9.4 },
      ],
      timestamp: baseTimestamp(),
      source: 'Demo Data (Not Live)',
      isDemo: true,
    },
  },
  {
    id: 'moderate',
    name: 'Moderate Pollution',
    description: 'Typical urban day with moderate air quality',
    data: {
      aqi: 118,
      category: 'Unhealthy for Sensitive Groups',
      standard: 'US EPA',
      indiaAqi: 71,
      indiaCategory: 'Satisfactory',
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: { value: 42.5, unit: 'µg/m³', description: 'Fine particulate matter smaller than 2.5 micrometers that penetrates deep into lungs' },
        pm10: { value: 85.0, unit: 'µg/m³', description: 'Inhalable particulate matter smaller than 10 micrometers from dust and smoke' },
        no2: { value: 48.3, unit: 'µg/m³', description: 'Nitrogen dioxide from vehicle exhaust and power plants' },
        so2: { value: 18.7, unit: 'µg/m³', description: 'Sulfur dioxide from fossil fuel combustion and industrial processes' },
        co: { value: 1.2, unit: 'mg/m³', description: 'Carbon monoxide from incomplete combustion in engines and stoves' },
        o3: { value: 78.0, unit: 'µg/m³', description: 'Ground-level ozone formed by sunlight reacting with vehicle/industrial emissions' },
      },
      location: { city: 'Bangalore', country: 'India', coordinates: { lat: 12.9716, lon: 77.5946 } },
      weather: { temperature: 28, humidity: 65, windSpeed: 8, description: 'Partly cloudy' },
      historical: [
        { time: '00:00', aqi: 96, pm25: 34.0 },
        { time: '04:00', aqi: 91, pm25: 31.2 },
        { time: '08:00', aqi: 128, pm25: 46.4 },
        { time: '12:00', aqi: 118, pm25: 42.5 },
        { time: '16:00', aqi: 109, pm25: 38.9 },
        { time: '20:00', aqi: 122, pm25: 44.1 },
      ],
      forecast: [
        { time: '+3h', aqi: 115, pm25: 41.0 },
        { time: '+6h', aqi: 98, pm25: 34.8 },
        { time: '+9h', aqi: 92, pm25: 31.9 },
        { time: '+12h', aqi: 125, pm25: 45.2 },
      ],
      timestamp: baseTimestamp(),
      source: 'Demo Data (Not Live)',
      isDemo: true,
    },
  },
  {
    id: 'severe',
    name: 'Severe Winter Smog',
    description: 'Heavy winter smog with hazardous air quality',
    data: {
      aqi: 370,
      category: 'Hazardous',
      standard: 'US EPA',
      indiaAqi: 429,
      indiaCategory: 'Severe',
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: { value: 320.0, unit: 'µg/m³', description: 'Fine particulate matter smaller than 2.5 micrometers that penetrates deep into lungs' },
        pm10: { value: 450.0, unit: 'µg/m³', description: 'Inhalable particulate matter smaller than 10 micrometers from dust and smoke' },
        no2: { value: 95.0, unit: 'µg/m³', description: 'Nitrogen dioxide from vehicle exhaust and power plants' },
        so2: { value: 42.0, unit: 'µg/m³', description: 'Sulfur dioxide from fossil fuel combustion and industrial processes' },
        co: { value: 3.8, unit: 'mg/m³', description: 'Carbon monoxide from incomplete combustion in engines and stoves' },
        o3: { value: 25.0, unit: 'µg/m³', description: 'Ground-level ozone formed by sunlight reacting with vehicle/industrial emissions' },
      },
      location: { city: 'Delhi', country: 'India', coordinates: { lat: 28.6139, lon: 77.209 } },
      weather: { temperature: 12, humidity: 92, windSpeed: 2, description: 'Dense fog and smog' },
      historical: [
        { time: '00:00', aqi: 390, pm25: 338.0 },
        { time: '04:00', aqi: 415, pm25: 370.0 },
        { time: '08:00', aqi: 405, pm25: 356.0 },
        { time: '12:00', aqi: 350, pm25: 298.0 },
        { time: '16:00', aqi: 342, pm25: 290.0 },
        { time: '20:00', aqi: 370, pm25: 320.0 },
      ],
      forecast: [
        { time: '+3h', aqi: 395, pm25: 344.0 },
        { time: '+6h', aqi: 410, pm25: 365.0 },
        { time: '+9h', aqi: 385, pm25: 332.0 },
        { time: '+12h', aqi: 340, pm25: 288.0 },
      ],
      timestamp: baseTimestamp(),
      source: 'Demo Data (Not Live)',
      isDemo: true,
    },
  },
  {
    id: 'indoor',
    name: 'Indoor Pollution Concern',
    description: 'Poor outdoor air with indoor cooking and ventilation issues',
    data: {
      aqi: 187,
      category: 'Unhealthy',
      standard: 'US EPA',
      indiaAqi: 305,
      indiaCategory: 'Very Poor',
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: { value: 125.0, unit: 'µg/m³', description: 'Fine particulate matter smaller than 2.5 micrometers that penetrates deep into lungs' },
        pm10: { value: 180.0, unit: 'µg/m³', description: 'Inhalable particulate matter smaller than 10 micrometers from dust and smoke' },
        no2: { value: 68.0, unit: 'µg/m³', description: 'Nitrogen dioxide from vehicle exhaust and power plants' },
        so2: { value: 25.0, unit: 'µg/m³', description: 'Sulfur dioxide from fossil fuel combustion and industrial processes' },
        co: { value: 2.5, unit: 'mg/m³', description: 'Carbon monoxide from incomplete combustion in engines and stoves' },
        o3: { value: 55.0, unit: 'µg/m³', description: 'Ground-level ozone formed by sunlight reacting with vehicle/industrial emissions' },
      },
      location: { city: 'Lucknow', country: 'India', coordinates: { lat: 26.8467, lon: 80.9462 } },
      weather: { temperature: 15, humidity: 80, windSpeed: 4, description: 'Hazy' },
      historical: [
        { time: '00:00', aqi: 195, pm25: 138.0 },
        { time: '04:00', aqi: 205, pm25: 155.0 },
        { time: '08:00', aqi: 212, pm25: 162.0 },
        { time: '12:00', aqi: 179, pm25: 110.0 },
        { time: '16:00', aqi: 175, pm25: 103.0 },
        { time: '20:00', aqi: 187, pm25: 125.0 },
      ],
      forecast: [
        { time: '+3h', aqi: 192, pm25: 134.0 },
        { time: '+6h', aqi: 204, pm25: 153.0 },
        { time: '+9h', aqi: 198, pm25: 145.0 },
        { time: '+12h', aqi: 182, pm25: 116.0 },
      ],
      timestamp: baseTimestamp(),
      source: 'Demo Data (Not Live)',
      isDemo: true,
    },
  },
];

export function getDemoScenario(id: string): DemoScenario | undefined {
  return demoScenarios.find((s) => s.id === id);
}

export function getDemoAQI(city?: string): AQIData {
  if (city) {
    const match = demoScenarios.find(
      (s) => s.data.location.city.toLowerCase() === city.toLowerCase()
    );
    if (match) return match.data;
  }
  return demoScenarios[1].data;
}
