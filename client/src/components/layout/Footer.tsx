import { Wind, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-charcoal text-white mt-auto" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-xl bg-emerald-600 p-2">
                <Wind className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold">BreatheWise AI</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Helping families and communities navigate air pollution with AI-powered insights and actionable recommendations.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Features</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/dashboard" className="hover:text-emerald-400 transition-colors">AQI Dashboard</Link></li>
              <li><Link to="/assistant" className="hover:text-emerald-400 transition-colors">AI Assistant</Link></li>
              <li><Link to="/routine" className="hover:text-emerald-400 transition-colors">Routine Planner</Link></li>
              <li><Link to="/simulator" className="hover:text-emerald-400 transition-colors">Impact Simulator</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4">About</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Built for the Urban Air Quality Challenge hackathon. Powered by Google Gemini AI and open environmental data.
            </p>
            <p className="text-sm text-slate-300 mt-4">
              Data sources: Open-Meteo, OpenAQ, OpenWeatherMap. AQI standards: US EPA / India NAQI.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-700 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-300">
            &copy; {CURRENT_YEAR} BreatheWise AI. Built with <Heart className="inline h-3 w-3 text-red-400" aria-label="love" /> for cleaner air.
          </p>
          <p className="text-xs text-slate-400">
            Health disclaimer: This app provides general environmental guidance, not medical advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
