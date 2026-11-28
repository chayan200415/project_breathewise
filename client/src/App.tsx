/**
 * BreatheWise AI - Application Root Component
 *
 * Sets up routing, global state (AQI context), and error boundary.
 * Pages are lazy-loaded with React.lazy for optimal bundle splitting
 * (Suspense boundary lives inside Layout so Navbar/Footer stay mounted).
 */
import { lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AQIProvider } from '@/context/AQIContext';
import { Layout } from '@/components/layout/Layout';
import { ErrorBoundary } from '@/components/ErrorBoundary';

/* ---------- Lazy-loaded page components for code splitting ---------- */
const LandingPage = lazy(() => import('@/pages/LandingPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const AssistantPage = lazy(() => import('@/pages/AssistantPage'));
const RoutinePage = lazy(() => import('@/pages/RoutinePage'));
const IndoorPage = lazy(() => import('@/pages/IndoorPage'));
const LifestylePage = lazy(() => import('@/pages/LifestylePage'));
const SimulatorPage = lazy(() => import('@/pages/SimulatorPage'));
const FamilyPage = lazy(() => import('@/pages/FamilyPage'));
const CommunityPage = lazy(() => import('@/pages/CommunityPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));

/**
 * Root application component.
 *
 * Renders the entire SPA wrapped in:
 * - {@link ErrorBoundary} — catches render errors with a recovery UI
 * - {@link BrowserRouter} — client-side routing
 * - {@link AQIProvider} — global air-quality state context
 */
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AQIProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/routine" element={<RoutinePage />} />
              <Route path="/indoor" element={<IndoorPage />} />
              <Route path="/lifestyle" element={<LifestylePage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/family" element={<FamilyPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </AQIProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
