/**
 * Layout — Page shell with Navbar, main content area, and Footer.
 *
 * Uses `<Outlet />` from React Router inside a `<Suspense>` boundary so the
 * header and footer remain visible while lazy-loaded route chunks load.
 * Includes a "Skip to main content" link for keyboard/screen-reader accessibility.
 */
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';

/** Page-level loading fallback shown inside Layout while a lazy page chunk loads. */
function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <LoadingSkeleton variant="card" className="h-64" />
    </div>
  );
}

/** Main application page shell. */
export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
