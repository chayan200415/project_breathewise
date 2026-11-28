import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AQIProvider } from '@/context/AQIContext';
import { Layout } from '@/components/layout/Layout';
import { ErrorBoundary } from '@/components/ErrorBoundary';

import LandingPage from '@/pages/LandingPage';
import DashboardPage from '@/pages/DashboardPage';
import AssistantPage from '@/pages/AssistantPage';
import RoutinePage from '@/pages/RoutinePage';
import IndoorPage from '@/pages/IndoorPage';
import LifestylePage from '@/pages/LifestylePage';
import SimulatorPage from '@/pages/SimulatorPage';
import FamilyPage from '@/pages/FamilyPage';
import CommunityPage from '@/pages/CommunityPage';
import SettingsPage from '@/pages/SettingsPage';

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
