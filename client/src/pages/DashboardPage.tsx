/**
 * DashboardPage — Real-time & demo AQI monitoring dashboard with dual-standard toggle.
 */
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Wind, Thermometer, Droplets, Clock, Info, AlertCircle, Cloud, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { useAQI } from '@/context/AQIContext';
import { getAQICategory, getAQIIcon, formatTimestamp } from '@/utils/aqi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const pollutantInfo: Record<string, { name: string; fullName: string; icon: string; fallbackDesc: string }> = {
  pm25: { name: 'PM2.5', fullName: 'Fine Particulate Matter', icon: '🔬', fallbackDesc: 'Particles smaller than 2.5 µm that can enter deep into lungs and bloodstream.' },
  pm10: { name: 'PM10', fullName: 'Coarse Particulate Matter', icon: '🌫️', fallbackDesc: 'Inhalable dust, pollen, and smoke particles under 10 µm.' },
  no2: { name: 'NO₂', fullName: 'Nitrogen Dioxide', icon: '🏭', fallbackDesc: 'Gas primarily from vehicle exhaust and fossil fuel combustion.' },
  so2: { name: 'SO₂', fullName: 'Sulfur Dioxide', icon: '⚗️', fallbackDesc: 'Irritating gas from coal/oil burning and industrial activity.' },
  co: { name: 'CO', fullName: 'Carbon Monoxide', icon: '💨', fallbackDesc: 'Colorless gas from incomplete combustion in engines and stoves.' },
  o3: { name: 'O₃', fullName: 'Ground-Level Ozone', icon: '☀️', fallbackDesc: 'Formed when sunlight reacts with pollutants from vehicles and industry.' },
};

/** Read user's saved default location from localStorage if configured. */
function getSavedDefaultCity(): string | null {
  try {
    const raw = localStorage.getItem('breathewise-profile');
    if (raw) {
      const parsed = JSON.parse(raw) as { location?: string };
      const trimmed = parsed.location?.trim();
      if (trimmed && trimmed.length >= 2) return trimmed;
    }
  } catch {
    // Ignore storage read error
  }
  return null;
}

/** Air Quality Dashboard page component. */
export default function DashboardPage() {
  const {
    aqiData, loading, error, demoScenarios, activeScenario, standard, setStandard,
    fetchByCity, fetchByLocation, loadDemoScenario, loadDemoScenarios, clearError,
  } = useAQI();
  const [searchQuery, setSearchQuery] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    void loadDemoScenarios();
    if (!aqiData) {
      const savedCity = getSavedDefaultCity();
      if (savedCity) {
        void fetchByCity(savedCity);
      } else {
        void loadDemoScenario('moderate');
      }
    }
  }, [aqiData, fetchByCity, loadDemoScenario, loadDemoScenarios]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (value.trim().length >= 2) {
      searchTimerRef.current = setTimeout(() => {
        void fetchByCity(value.trim());
      }, 500);
    }
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser. Please search by city.');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void fetchByLocation(pos.coords.latitude, pos.coords.longitude);
        setGeoLoading(false);
      },
      () => {
        setGeoError('Location permission denied or unavailable. Search for a city manually.');
        setGeoLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const activeStandard = aqiData?.standard ?? (standard === 'india' ? 'India NAQI' : 'US EPA');
  const category = aqiData ? getAQICategory(aqiData.aqi, activeStandard) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Air Quality Dashboard</h1>
          <p className="text-slate-600 mt-1">Monitor air quality and understand what each pollutant means for your health.</p>
        </div>

        {/* Standard Selector */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start" role="group" aria-label="Select AQI Standard">
          <button
            type="button"
            onClick={() => setStandard('india')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              standard === 'india' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-gray-900'
            }`}
            aria-pressed={standard === 'india'}
          >
            India NAQI
          </button>
          <button
            type="button"
            onClick={() => setStandard('epa')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              standard === 'epa' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-gray-900'
            }`}
            aria-pressed={standard === 'epa'}
          >
            US EPA
          </button>
        </div>
      </div>

      {/* Search & Location */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search city (e.g., Delhi, Lucknow, Bangalore, Shimla)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-gray-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            aria-label="Search for a city"
          />
        </div>
        <Button variant="outline" onClick={handleGeolocation} loading={geoLoading} icon={<MapPin className="h-4 w-4" />}>
          Use My Location
        </Button>
      </div>

      {geoError && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-4" role="status">
          {geoError}
        </p>
      )}

      {/* Demo Scenarios */}
      {demoScenarios.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Demo scenarios">
          <span className="text-sm text-slate-500 self-center mr-1">Demo Scenarios:</span>
          {demoScenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => void loadDemoScenario(s.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeScenario === s.id ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              aria-pressed={activeScenario === s.id}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {aqiData?.isDemo && <div className="mb-6"><DemoBanner source={aqiData.source} /></div>}
      {error && <div className="mb-6"><ErrorState message={error} onRetry={() => { clearError(); void loadDemoScenario('moderate'); }} /></div>}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1"><LoadingSkeleton variant="card" className="h-64" /></div>
          <div className="lg:col-span-2"><LoadingSkeleton variant="card" className="h-64" /></div>
        </div>
      )}

      {aqiData && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* AQI Gauge Card */}
            <Card className="lg:col-span-1 text-center" padding="lg">
              <div className="mb-4">
                <MapPin className="h-5 w-5 text-emerald-600 mx-auto mb-2" aria-hidden="true" />
                <h2 className="text-xl font-bold text-gray-900">{aqiData.location.city}</h2>
                <p className="text-sm text-slate-500">{aqiData.location.country}</p>
                <div className="mt-2">
                  <Badge variant="info" size="sm">Standard: {activeStandard}</Badge>
                </div>
              </div>
              <div
                className="inline-flex items-center justify-center w-32 h-32 rounded-full border-8 mb-4"
                style={{ borderColor: category?.color }}
                role="img"
                aria-label={`AQI ${aqiData.aqi} (${activeStandard}), category: ${aqiData.category}`}
              >
                <div>
                  <div className="text-4xl font-bold" style={{ color: category?.textColor }}>{aqiData.aqi}</div>
                  <div className="text-xs text-slate-500">{activeStandard}</div>
                </div>
              </div>
              <div>
                <Badge variant={aqiData.aqi <= 50 ? 'success' : aqiData.aqi <= 150 ? 'warning' : aqiData.aqi <= 250 ? 'danger' : 'purple'} size="md">
                  {getAQIIcon(aqiData.aqi)} {aqiData.category}
                </Badge>
              </div>
              <p className="text-sm text-slate-600 mt-4">{category?.healthImplication}</p>
              {category?.cautionaryStatement && category.cautionaryStatement !== 'None.' && (
                <p className="text-sm text-amber-700 bg-amber-50 rounded-lg p-3 mt-3">
                  <AlertCircle className="inline h-4 w-4 mr-1" aria-hidden="true" />{category.cautionaryStatement}
                </p>
              )}
            </Card>

            {/* Pollutants Grid */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pollutant Levels &amp; Explanations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(pollutantInfo).map(([key, info]) => {
                  const data = aqiData.pollutants[key as keyof typeof aqiData.pollutants];
                  return (
                    <Card key={key} padding="sm" className="flex flex-col justify-between">
                      <div className="text-center">
                        <div className="text-2xl mb-1" aria-hidden="true">{info.icon}</div>
                        <div className="text-sm font-semibold text-gray-900">{info.name}</div>
                        <div className="text-xs text-slate-500">{info.fullName}</div>
                        {data ? (
                          <div className="mt-2">
                            <span className="text-2xl font-bold text-gray-900">{data.value}</span>{' '}
                            <span className="text-xs text-slate-500">{data.unit}</span>
                          </div>
                        ) : (
                          <div className="text-sm text-slate-400 mt-2">Unavailable</div>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100 leading-relaxed">
                        {data?.description || info.fallbackDesc}
                      </p>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Historical Trend & Forecast */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-600" aria-hidden="true" /> 24-Hour AQI Trend
                </h3>
                {aqiData.isDemo && <Badge variant="warning" size="sm">Demo Trend</Badge>}
              </div>
              {aqiData.historical && aqiData.historical.length > 0 ? (
                <>
                  <p className="sr-only">Area chart showing 24-hour AQI trend for {aqiData.location.city}</p>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={aqiData.historical}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                        <Tooltip formatter={(val) => [`AQI ${val ?? ''}`, 'AQI']} />
                        <Area type="monotone" dataKey="aqi" stroke="#059669" fill="#d1fae5" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-500 py-8 text-center">Historical trend data is unavailable for this live station.</p>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" aria-hidden="true" /> Short-Term Forecast
                </h3>
                {aqiData.isDemo && <Badge variant="warning" size="sm">Demo Forecast</Badge>}
              </div>
              {aqiData.forecast && aqiData.forecast.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {aqiData.forecast.map((point) => (
                    <div key={point.time} className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-center">
                      <div className="text-xs font-medium text-slate-500">{point.time}</div>
                      <div className="text-2xl font-bold text-gray-900 my-1">{point.aqi}</div>
                      {point.pm25 != null && <div className="text-xs text-slate-500">PM2.5: {point.pm25}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 py-8 text-center">Forecast data is unavailable for this live station.</p>
              )}
            </Card>
          </div>

          {/* Weather & Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {aqiData.weather && (
              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Cloud className="h-5 w-5 text-blue-500" aria-hidden="true" /> Weather Conditions
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3"><Thermometer className="h-5 w-5 text-orange-500" aria-hidden="true" /><div><div className="text-sm text-slate-500">Temperature</div><div className="font-semibold">{aqiData.weather.temperature}°C</div></div></div>
                  <div className="flex items-center gap-3"><Droplets className="h-5 w-5 text-blue-500" aria-hidden="true" /><div><div className="text-sm text-slate-500">Humidity</div><div className="font-semibold">{aqiData.weather.humidity}%</div></div></div>
                  <div className="flex items-center gap-3"><Wind className="h-5 w-5 text-slate-500" aria-hidden="true" /><div><div className="text-sm text-slate-500">Wind Speed</div><div className="font-semibold">{aqiData.weather.windSpeed} km/h</div></div></div>
                  <div className="flex items-center gap-3"><Cloud className="h-5 w-5 text-slate-400" aria-hidden="true" /><div><div className="text-sm text-slate-500">Conditions</div><div className="font-semibold capitalize">{aqiData.weather.description}</div></div></div>
                </div>
              </Card>
            )}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Info className="h-5 w-5 text-emerald-500" aria-hidden="true" /> Data Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3"><Clock className="h-4 w-4 text-slate-400" aria-hidden="true" /><div><div className="text-sm text-slate-500">Last Updated</div><div className="text-sm font-medium">{formatTimestamp(aqiData.timestamp)}</div></div></div>
                <div className="flex items-center gap-3"><Info className="h-4 w-4 text-slate-400" aria-hidden="true" /><div><div className="text-sm text-slate-500">Data Source</div><div className="text-sm font-medium">{aqiData.source}</div></div></div>
                <div className="flex items-center gap-3"><Wind className="h-4 w-4 text-slate-400" aria-hidden="true" /><div><div className="text-sm text-slate-500">AQI Standard</div><div className="text-sm font-medium">{activeStandard}</div></div></div>
                <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" /><div><div className="text-sm text-slate-500">Dominant Pollutant</div><div className="text-sm font-medium">{aqiData.dominantPollutant}</div></div></div>
              </div>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}
