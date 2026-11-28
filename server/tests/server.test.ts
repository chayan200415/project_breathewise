/**
 * Server Tests - AQI Service and Emissions Calculator
 */
import { describe, it, expect } from 'vitest';
import { calculateAQIFromPM25, calculateIndiaNAQIFromPM25, applyAQIStandard } from '../src/services/aqiService.js';
import { calculateEmissions, compareEmissions } from '../src/utils/emissions.js';
import { getAQICategory, getIndiaAQICategory, AQI_CATEGORIES, INDIA_AQI_CATEGORIES } from '../src/types/aqi.js';
import { getDemoAQI, getDemoScenario, demoScenarios } from '../src/services/demoData.js';

describe('AQI Classification', () => {
  it('should classify AQI 25 as Good', () => {
    const cat = getAQICategory(25);
    expect(cat.label).toBe('Good');
  });

  it('should classify AQI 75 as Moderate', () => {
    const cat = getAQICategory(75);
    expect(cat.label).toBe('Moderate');
  });

  it('should classify AQI 125 as Unhealthy for Sensitive Groups', () => {
    const cat = getAQICategory(125);
    expect(cat.label).toBe('Unhealthy for Sensitive Groups');
  });

  it('should classify AQI 175 as Unhealthy', () => {
    const cat = getAQICategory(175);
    expect(cat.label).toBe('Unhealthy');
  });

  it('should classify AQI 250 as Very Unhealthy', () => {
    const cat = getAQICategory(250);
    expect(cat.label).toBe('Very Unhealthy');
  });

  it('should classify AQI 400 as Hazardous', () => {
    const cat = getAQICategory(400);
    expect(cat.label).toBe('Hazardous');
  });

  it('should handle boundary values correctly', () => {
    expect(getAQICategory(0).label).toBe('Good');
    expect(getAQICategory(50).label).toBe('Good');
    expect(getAQICategory(51).label).toBe('Moderate');
    expect(getAQICategory(100).label).toBe('Moderate');
    expect(getAQICategory(101).label).toBe('Unhealthy for Sensitive Groups');
  });

  it('should return Hazardous for values > 500', () => {
    const cat = getAQICategory(600);
    expect(cat.label).toBe('Hazardous');
  });
});

describe('AQI Calculation from PM2.5', () => {
  it('should calculate AQI 0 for PM2.5 = 0', () => {
    expect(calculateAQIFromPM25(0)).toBe(0);
  });

  it('should calculate AQI ~50 for PM2.5 = 12.0', () => {
    expect(calculateAQIFromPM25(12.0)).toBe(50);
  });

  it('should calculate AQI in range 51-100 for PM2.5 = 25', () => {
    const aqi = calculateAQIFromPM25(25);
    expect(aqi).toBeGreaterThanOrEqual(51);
    expect(aqi).toBeLessThanOrEqual(100);
  });

  it('should calculate AQI 500 for PM2.5 > 500', () => {
    expect(calculateAQIFromPM25(600)).toBe(500);
  });
});

describe('Emissions Calculator', () => {
  it('should calculate emissions for petrol car', () => {
    const result = calculateEmissions({
      distanceKm: 15,
      vehicleType: 'car_petrol',
      daysPerWeek: 5,
    });
    expect(result.dailyEmissionsKg).toBeGreaterThan(0);
    expect(result.weeklyEmissionsKg).toBeCloseTo(result.dailyEmissionsKg * 5, 1);
    expect(result.assumptions.length).toBeGreaterThan(0);
    expect(result.methodology).toBeTruthy();
  });

  it('should return zero emissions for bicycle', () => {
    const result = calculateEmissions({
      distanceKm: 10,
      vehicleType: 'bicycle',
      daysPerWeek: 5,
    });
    expect(result.dailyEmissionsKg).toBe(0);
    expect(result.weeklyEmissionsKg).toBe(0);
    expect(result.yearlyEmissionsKg).toBe(0);
  });

  it('should return zero emissions for walking', () => {
    const result = calculateEmissions({
      distanceKm: 3,
      vehicleType: 'walking',
      daysPerWeek: 5,
    });
    expect(result.dailyEmissionsKg).toBe(0);
  });

  it('should calculate lower emissions for bus than car', () => {
    const car = calculateEmissions({ distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5 });
    const bus = calculateEmissions({ distanceKm: 15, vehicleType: 'bus', daysPerWeek: 5 });
    expect(bus.dailyEmissionsKg).toBeLessThan(car.dailyEmissionsKg);
  });

  it('should use custom fuel efficiency when provided', () => {
    const defaultCar = calculateEmissions({ distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5 });
    const efficientCar = calculateEmissions({ distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5, fuelEfficiency: 20 });
    expect(efficientCar.dailyEmissionsKg).toBeLessThan(defaultCar.dailyEmissionsKg);
  });
});

describe('Emissions Comparison', () => {
  it('should correctly compare car vs metro', () => {
    const result = compareEmissions(
      { distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5 },
      { distanceKm: 15, vehicleType: 'metro', daysPerWeek: 5 }
    );
    expect(result.savedYearlyKg).toBeGreaterThan(0);
    expect(result.percentReduction).toBeGreaterThan(0);
    expect(result.percentReduction).toBeLessThanOrEqual(100);
    expect(result.equivalents.treesEquivalent).toBeGreaterThanOrEqual(0);
    expect(result.disclaimer).toBeTruthy();
  });

  it('should show zero savings when both are bicycle', () => {
    const result = compareEmissions(
      { distanceKm: 10, vehicleType: 'bicycle', daysPerWeek: 5 },
      { distanceKm: 10, vehicleType: 'bicycle', daysPerWeek: 5 }
    );
    expect(result.savedYearlyKg).toBe(0);
    expect(result.percentReduction).toBe(0);
  });

  it('should include proper disclaimer about AQI', () => {
    const result = compareEmissions(
      { distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5 },
      { distanceKm: 15, vehicleType: 'bus', daysPerWeek: 5 }
    );
    expect(result.disclaimer).toContain('do not directly translate');
  });
});

describe('Demo Data', () => {
  it('should have all required demo scenarios', () => {
    expect(demoScenarios.length).toBeGreaterThanOrEqual(4);
    const ids = demoScenarios.map((s) => s.id);
    expect(ids).toContain('good');
    expect(ids).toContain('moderate');
    expect(ids).toContain('severe');
    expect(ids).toContain('indoor');
  });

  it('should return demo data for known city', () => {
    const data = getDemoAQI('Delhi');
    expect(data.location.city).toBe('Delhi');
    expect(data.isDemo).toBe(true);
  });

  it('should return default demo data for unknown city', () => {
    const data = getDemoAQI('UnknownCity');
    expect(data.isDemo).toBe(true);
  });

  it('should mark all demo data with isDemo flag', () => {
    for (const scenario of demoScenarios) {
      expect(scenario.data.isDemo).toBe(true);
      expect(scenario.data.source).toContain('Demo');
    }
  });

  it('should return specific scenario by id', () => {
    const scenario = getDemoScenario('severe');
    expect(scenario).toBeDefined();
    expect(scenario!.data.aqi).toBeGreaterThan(300);
  });
});

describe('Input Validation', () => {
  it('should have all AQI categories covering 0-500', () => {
    // Verify continuous coverage
    expect(AQI_CATEGORIES[0].range[0]).toBe(0);
    for (let i = 1; i < AQI_CATEGORIES.length; i++) {
      expect(AQI_CATEGORIES[i].range[0]).toBe(AQI_CATEGORIES[i - 1].range[1] + 1);
    }
    expect(AQI_CATEGORIES[AQI_CATEGORIES.length - 1].range[1]).toBe(500);
  });

  it('should cover 0-500 continuously for India NAQI categories', () => {
    expect(INDIA_AQI_CATEGORIES[0].range[0]).toBe(0);
    for (let i = 1; i < INDIA_AQI_CATEGORIES.length; i++) {
      expect(INDIA_AQI_CATEGORIES[i].range[0]).toBe(INDIA_AQI_CATEGORIES[i - 1].range[1] + 1);
    }
    expect(INDIA_AQI_CATEGORIES[INDIA_AQI_CATEGORIES.length - 1].range[1]).toBe(500);
  });
});

describe('India NAQI Standard Support', () => {
  it('calculates India NAQI correctly from PM2.5', () => {
    expect(calculateIndiaNAQIFromPM25(30)).toBe(50);
    expect(calculateIndiaNAQIFromPM25(60)).toBe(100);
    expect(calculateIndiaNAQIFromPM25(320)).toBeGreaterThan(400);
  });

  it('classifies India NAQI categories correctly', () => {
    expect(getIndiaAQICategory(45).label).toBe('Good');
    expect(getIndiaAQICategory(80).label).toBe('Satisfactory');
    expect(getIndiaAQICategory(150).label).toBe('Moderate');
    expect(getIndiaAQICategory(250).label).toBe('Poor');
    expect(getIndiaAQICategory(350).label).toBe('Very Poor');
    expect(getIndiaAQICategory(430).label).toBe('Severe');
  });

  it('switches standard cleanly via applyAQIStandard', () => {
    const delhi = getDemoAQI('Delhi');
    const indiaView = applyAQIStandard(delhi, 'india');
    expect(indiaView.standard).toBe('India NAQI');
    expect(indiaView.category).toBe('Severe');

    const epaView = applyAQIStandard(delhi, 'epa');
    expect(epaView.standard).toBe('US EPA');
    expect(epaView.category).toBe('Hazardous');
  });
});

