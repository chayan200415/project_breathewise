/**
 * Client Tests - AQI utilities and component rendering
 */
import { describe, it, expect } from 'vitest';
import { getAQICategory, getAQIIcon, formatTimestamp, debounce, generateId } from '@/utils/aqi';

describe('AQI Category Classification', () => {
  it('classifies AQI 25 as Good', () => {
    expect(getAQICategory(25).label).toBe('Good');
  });
  it('classifies AQI 75 as Moderate', () => {
    expect(getAQICategory(75).label).toBe('Moderate');
  });
  it('classifies AQI 125 as Unhealthy for Sensitive Groups', () => {
    expect(getAQICategory(125).label).toBe('Unhealthy for Sensitive Groups');
  });
  it('classifies AQI 175 as Unhealthy', () => {
    expect(getAQICategory(175).label).toBe('Unhealthy');
  });
  it('classifies AQI 250 as Very Unhealthy', () => {
    expect(getAQICategory(250).label).toBe('Very Unhealthy');
  });
  it('classifies AQI 400 as Hazardous', () => {
    expect(getAQICategory(400).label).toBe('Hazardous');
  });
  it('handles boundary at 50/51', () => {
    expect(getAQICategory(50).label).toBe('Good');
    expect(getAQICategory(51).label).toBe('Moderate');
  });
  it('returns category with all required fields', () => {
    const cat = getAQICategory(100);
    expect(cat).toHaveProperty('label');
    expect(cat).toHaveProperty('color');
    expect(cat).toHaveProperty('textColor');
    expect(cat).toHaveProperty('healthImplication');
    expect(cat).toHaveProperty('cautionaryStatement');
    expect(cat).toHaveProperty('range');
  });
});

describe('AQI Icon', () => {
  it('returns green for good AQI', () => {
    expect(getAQIIcon(30)).toBe('🟢');
  });
  it('returns yellow for moderate', () => {
    expect(getAQIIcon(75)).toBe('🟡');
  });
  it('returns orange for unhealthy-sensitive', () => {
    expect(getAQIIcon(130)).toBe('🟠');
  });
  it('returns red for unhealthy', () => {
    expect(getAQIIcon(180)).toBe('🔴');
  });
  it('returns purple for very unhealthy', () => {
    expect(getAQIIcon(260)).toBe('🟣');
  });
  it('returns black for hazardous', () => {
    expect(getAQIIcon(400)).toBe('⚫');
  });
});

describe('formatTimestamp', () => {
  it('formats valid ISO timestamp', () => {
    const result = formatTimestamp('2026-11-23T10:30:00Z');
    expect(result).toBeTruthy();
    expect(result).not.toBe('Unknown');
  });
  it('returns Unknown for invalid timestamp', () => {
    expect(formatTimestamp('not-a-date')).toBe('Unknown');
  });
});

describe('generateId', () => {
  it('generates unique IDs', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });
  it('returns non-empty string', () => {
    expect(generateId().length).toBeGreaterThan(0);
  });
});

describe('debounce', () => {
  it('is a function', () => {
    const fn = debounce(() => {}, 100);
    expect(typeof fn).toBe('function');
  });
});
