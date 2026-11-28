/**
 * Emissions Calculator Utility
 * Provides transparent calculations for the What-If Pollution Impact Simulator
 */

export interface EmissionsInput {
  distanceKm: number;
  vehicleType: 'car_petrol' | 'car_diesel' | 'motorcycle' | 'bus' | 'metro' | 'bicycle' | 'walking' | 'ev' | 'carpool';
  fuelEfficiency?: number; // km/l, optional override
  daysPerWeek: number;
  passengers?: number; // for carpool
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

/**
 * CO₂ emission factors (kg CO₂ per km per passenger)
 * Sources: IPCC, IEA, India GHG platform
 * These are approximate averages and actual values vary by vehicle, conditions, and occupancy
 */
const EMISSION_FACTORS: Record<string, { factor: number; description: string }> = {
  car_petrol: { factor: 0.192, description: 'Average petrol car (1 occupant), ~12 km/l, 2.31 kg CO₂/l' },
  car_diesel: { factor: 0.171, description: 'Average diesel car (1 occupant), ~15 km/l, 2.68 kg CO₂/l' },
  motorcycle: { factor: 0.072, description: 'Average motorcycle, ~40 km/l, 2.31 kg CO₂/l' },
  bus: { factor: 0.029, description: 'City bus per passenger, avg 40 passengers, diesel' },
  metro: { factor: 0.015, description: 'Metro rail per passenger, based on grid emission factor' },
  bicycle: { factor: 0, description: 'Zero direct emissions' },
  walking: { factor: 0, description: 'Zero direct emissions' },
  ev: { factor: 0.05, description: 'Electric vehicle, based on India grid emission factor ~0.82 kg CO₂/kWh, ~6 km/kWh' },
  carpool: { factor: 0.064, description: 'Petrol car with 3 occupants sharing emissions' },
};

/** Calculate emissions for a given transport mode */
export function calculateEmissions(input: EmissionsInput): EmissionsResult {
  const factorInfo = EMISSION_FACTORS[input.vehicleType] || EMISSION_FACTORS.car_petrol;
  let emissionFactor = factorInfo.factor;

  // If custom fuel efficiency provided for car types, recalculate
  if (input.fuelEfficiency && (input.vehicleType === 'car_petrol' || input.vehicleType === 'car_diesel')) {
    const co2PerLiter = input.vehicleType === 'car_petrol' ? 2.31 : 2.68;
    emissionFactor = co2PerLiter / input.fuelEfficiency;
  }

  // For carpool, divide by passengers
  if (input.vehicleType === 'carpool' && input.passengers && input.passengers > 1) {
    emissionFactor = EMISSION_FACTORS.car_petrol.factor / input.passengers;
  }

  const roundTrip = input.distanceKm * 2;
  const dailyKg = roundTrip * emissionFactor;
  const weeklyKg = dailyKg * input.daysPerWeek;
  const monthlyKg = weeklyKg * 4.33;
  const yearlyKg = weeklyKg * 52;

  const assumptions = [
    factorInfo.description,
    `Distance: ${input.distanceKm} km one way (${roundTrip} km round trip)`,
    `Commuting ${input.daysPerWeek} days per week`,
    'Emissions are approximate averages; actual values vary by vehicle age, maintenance, traffic, and driving conditions',
  ];

  if (input.fuelEfficiency) {
    assumptions.push(`Custom fuel efficiency: ${input.fuelEfficiency} km/l`);
  }

  return {
    dailyEmissionsKg: Math.round(dailyKg * 1000) / 1000,
    weeklyEmissionsKg: Math.round(weeklyKg * 1000) / 1000,
    monthlyEmissionsKg: Math.round(monthlyKg * 100) / 100,
    yearlyEmissionsKg: Math.round(yearlyKg * 100) / 100,
    assumptions,
    methodology: 'Emissions calculated using IPCC-based emission factors per vehicle-km, multiplied by round-trip distance and commuting frequency. Factors represent average conditions and do not account for cold starts, traffic congestion, or vehicle-specific variations.',
  };
}

/** Compare two transport modes */
export function compareEmissions(
  current: EmissionsInput,
  alternative: EmissionsInput
): ComparisonResult {
  const currentResult = calculateEmissions(current);
  const alternativeResult = calculateEmissions(alternative);

  const savedDaily = currentResult.dailyEmissionsKg - alternativeResult.dailyEmissionsKg;
  const savedWeekly = currentResult.weeklyEmissionsKg - alternativeResult.weeklyEmissionsKg;
  const savedMonthly = currentResult.monthlyEmissionsKg - alternativeResult.monthlyEmissionsKg;
  const savedYearly = currentResult.yearlyEmissionsKg - alternativeResult.yearlyEmissionsKg;

  const percentReduction = currentResult.yearlyEmissionsKg > 0
    ? Math.round((savedYearly / currentResult.yearlyEmissionsKg) * 100)
    : 0;

  // A mature tree absorbs approximately 22 kg CO₂ per year (US Forest Service estimate)
  const treesEquivalent = Math.round((savedYearly / 22) * 10) / 10;

  return {
    current: currentResult,
    alternative: alternativeResult,
    savedDailyKg: Math.round(savedDaily * 1000) / 1000,
    savedWeeklyKg: Math.round(savedWeekly * 1000) / 1000,
    savedMonthlyKg: Math.round(savedMonthly * 100) / 100,
    savedYearlyKg: Math.round(savedYearly * 100) / 100,
    percentReduction,
    equivalents: {
      treesEquivalent,
      description: `Equivalent to planting approximately ${treesEquivalent} trees (based on ~22 kg CO₂ absorbed per mature tree per year, US Forest Service estimate)`,
    },
    disclaimer: 'These calculations estimate personal emissions savings from transportation choices. Important: Individual emissions reductions, while valuable, do not directly translate to measurable improvements in local AQI readings. Air quality is influenced by many factors including industrial emissions, weather patterns, geography, and regional pollution transport. Personal choices contribute to collective improvement over time.',
  };
}

