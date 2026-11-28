/**
 * Navbar — Top navigation bar with desktop dropdown and animated mobile drawer.
 *
 * Supports keyboard navigation (Enter/Space/Escape) and outside-click dismissal
 * for the "More" overflow menu.
 */
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, Menu, X, BarChart3, MessageSquare, Calendar, Home as HomeIcon, Shield, Users, Leaf, Settings, FlaskConical, ChevronDown } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { path: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { path: '/routine', label: 'Routine Planner', icon: Calendar },
  { path: '/indoor', label: 'Indoor Air', icon: HomeIcon },
  { path: '/lifestyle', label: 'Green Living', icon: Leaf },
  { path: '/simulator', label: 'Impact Simulator', icon: FlaskConical },
  { path: '/family', label: 'Family Protection', icon: Shield },
  { path: '/community', label: 'Community', icon: Users },
];

/** Primary application navigation bar. */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  const overflowActive = navItems.slice(5).some((item) => item.path === location.pathname);

  return (
    <header className="sticky top-0 z-50 glass border-b border-slate-200/50">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group" aria-label="BreatheWise AI Home">
            <div className="rounded-xl bg-emerald-600 p-2 group-hover:bg-emerald-700 transition-colors">
              <Wind className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold text-charcoal hidden sm:block">
              Breathe<span className="text-emerald-600">Wise</span> AI
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.slice(0, 5).map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100 hover:text-charcoal'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
            <div
              className="relative"
              ref={moreMenuRef}
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  overflowActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
              >
                More <ChevronDown className={`h-3 w-3 transition-transform ${moreOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {moreOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-1 w-48 rounded-xl bg-white shadow-lg border border-slate-200 py-2 z-50"
                >
                  {navItems.slice(5).map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center gap-2 px-4 py-2 text-sm ${
                          isActive ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <item.icon className="h-4 w-4" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/settings" className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors" aria-label="Settings">
              <Settings className="h-5 w-5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-slate-200/50 py-4"
            >
              <div className="space-y-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
