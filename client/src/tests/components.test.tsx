/**
 * Frontend Component & Interaction Tests
 */
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { ErrorState } from '@/components/ui/ErrorState';
import { AQIProvider } from '@/context/AQIContext';
import LandingPage from '@/pages/LandingPage';
import DashboardPage from '@/pages/DashboardPage';
import SimulatorPage from '@/pages/SimulatorPage';
import AssistantPage from '@/pages/AssistantPage';
import * as api from '@/services/api';

// Polyfill IntersectionObserver for Framer Motion whileInView
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;

// Polyfill ResizeObserver for Recharts ResponsiveContainer
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

// Polyfill scrollIntoView for jsdom
Element.prototype.scrollIntoView = vi.fn();

const sampleDemoAQI = {
  aqi: 71,
  category: 'Satisfactory',
  standard: 'India NAQI' as const,
  dominantPollutant: 'PM2.5',
  pollutants: {
    pm25: { value: 42.5, unit: 'µg/m³', description: 'Fine particulate matter' },
    pm10: { value: 85.0, unit: 'µg/m³', description: 'Coarse particulate matter' },
  },
  location: { city: 'Bangalore', country: 'India' },
  weather: { temperature: 28, humidity: 65, windSpeed: 8, description: 'Partly cloudy' },
  historical: [{ time: '08:00', aqi: 80 }],
  forecast: [{ time: '+3h', aqi: 75, pm25: 41 }],
  timestamp: '2026-11-25T00:00:00Z',
  source: 'Demo Data (Not Live)',
  isDemo: true,
};

describe('UI Primitives', () => {
  it('renders Button and handles click', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click Me</Button>);
    fireEvent.click(screen.getByRole('button', { name: /click me/i }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders DemoBanner with non-live notice', () => {
    render(<DemoBanner />);
    expect(screen.getByRole('status')).toHaveTextContent(/demo mode/i);
  });

  it('renders ErrorState with retry button', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Network failed" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Network failed');
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('Pages Rendering & Interactions', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(api, 'fetchDemoScenarios').mockResolvedValue([
      { id: 'good', name: 'Good Air Quality', description: 'Clear day', city: 'Shimla', aqi: 35, category: 'Good' },
      { id: 'moderate', name: 'Moderate Pollution', description: 'Urban day', city: 'Bangalore', aqi: 71, category: 'Satisfactory' },
    ]);
    vi.spyOn(api, 'fetchDemoAQI').mockResolvedValue(sampleDemoAQI);
  });

  it('renders LandingPage with primary CTA links', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/breathe better/i);
    expect(screen.getByRole('link', { name: /view air quality/i })).toHaveAttribute('href', '/dashboard');
  });

  it('renders DashboardPage, loads demo AQI, and supports standard toggle', async () => {
    render(
      <MemoryRouter>
        <AQIProvider>
          <DashboardPage />
        </AQIProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Bangalore')).toBeInTheDocument();
    });
    expect(screen.getByText('71')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /search for a city/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'India NAQI' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders AssistantPage and submits a user question', async () => {
    vi.spyOn(api, 'sendChatMessage').mockResolvedValue({
      message: 'Keep windows closed when PM2.5 is high.',
      recommendations: [
        { action: 'Run HEPA purifier', reason: 'Filters PM2.5', when: 'Indoors', benefit: 'Cleaner indoor air', confidence: 'high' },
      ],
      disclaimer: 'Not medical advice.',
      isDemo: true,
    });

    render(
      <MemoryRouter>
        <AQIProvider>
          <AssistantPage />
        </AQIProvider>
      </MemoryRouter>
    );

    const input = screen.getByLabelText(/type your message/i);
    fireEvent.change(input, { target: { value: 'Should I open my windows?' } });
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByText(/keep windows closed/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Run HEPA purifier')).toBeInTheDocument();
  });

  it('renders SimulatorPage and displays emissions comparison results', async () => {
    vi.spyOn(api, 'compareEmissions').mockResolvedValue({
      current: { dailyEmissionsKg: 5.76, weeklyEmissionsKg: 28.8, monthlyEmissionsKg: 124.7, yearlyEmissionsKg: 1497.6, assumptions: ['Petrol car'], methodology: 'IPCC factors' },
      alternative: { dailyEmissionsKg: 0.45, weeklyEmissionsKg: 2.25, monthlyEmissionsKg: 9.74, yearlyEmissionsKg: 117, assumptions: ['Metro'], methodology: 'IPCC factors' },
      savedDailyKg: 5.31,
      savedWeeklyKg: 26.55,
      savedMonthlyKg: 114.96,
      savedYearlyKg: 1380.6,
      percentReduction: 92,
      equivalents: { treesEquivalent: 62.8, description: 'Trees absorbed' },
      disclaimer: 'Personal reductions do not directly equal citywide AQI improvement.',
    });

    render(
      <MemoryRouter>
        <SimulatorPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /compare emissions/i }));

    await waitFor(() => {
      expect(screen.getByText('92%')).toBeInTheDocument();
    });
    expect(screen.getByText(/1380.6 kg/i)).toBeInTheDocument();
    expect(screen.getByText(/do not directly equal citywide AQI/i)).toBeInTheDocument();
  });
});
