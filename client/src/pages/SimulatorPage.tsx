import { useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, ArrowRight, TreePine, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { compareEmissions } from '@/services/api';
import type { EmissionsInput, ComparisonResult } from '@/types';

const vehicleTypes = [
  { value: 'car_petrol', label: 'Car (Petrol)' }, { value: 'car_diesel', label: 'Car (Diesel)' },
  { value: 'motorcycle', label: 'Motorcycle' }, { value: 'bus', label: 'Public Bus' },
  { value: 'metro', label: 'Metro/Train' }, { value: 'ev', label: 'Electric Vehicle' },
  { value: 'carpool', label: 'Carpool' }, { value: 'bicycle', label: 'Bicycle' }, { value: 'walking', label: 'Walking' },
];

export default function SimulatorPage() {
  const [current, setCurrent] = useState<EmissionsInput>({ distanceKm: 15, vehicleType: 'car_petrol', daysPerWeek: 5, fuelEfficiency: 12 });
  const [alternative, setAlternative] = useState<EmissionsInput>({ distanceKm: 15, vehicleType: 'metro', daysPerWeek: 5, passengers: 3 });
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async () => {
    setLoading(true); setError(null);
    try { setResult(await compareEmissions(current, alternative)); } catch (err) { setError((err as Error).message); } finally { setLoading(false); }
  };

  const chartData = result ? [
    { name: 'Daily', current: result.current.dailyEmissionsKg, alternative: result.alternative.dailyEmissionsKg },
    { name: 'Weekly', current: result.current.weeklyEmissionsKg, alternative: result.alternative.weeklyEmissionsKg },
    { name: 'Monthly', current: result.current.monthlyEmissionsKg, alternative: result.alternative.monthlyEmissionsKg },
  ] : [];

  const isCar = (v: string) => v === 'car_petrol' || v === 'car_diesel';

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><FlaskConical className="h-8 w-8 text-emerald-600" aria-hidden="true" /> What-If Impact Simulator</h1>
        <p className="text-slate-600 mt-1">Compare commuting choices and see estimated emissions differences with transparent methodology.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="border-red-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500" aria-hidden="true" /> Current Transport</h2>
          <div className="space-y-4">
            <div><label htmlFor="current-vehicle" className="block text-sm font-medium text-slate-700 mb-1">Vehicle Type</label><select id="current-vehicle" value={current.vehicleType} onChange={(e) => setCurrent({ ...current, vehicleType: e.target.value as EmissionsInput['vehicleType'] })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500">{vehicleTypes.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}</select></div>
            <div><label htmlFor="current-distance" className="block text-sm font-medium text-slate-700 mb-1">One-way Distance (km)</label><input id="current-distance" type="number" min="0.1" max="500" step="0.5" value={current.distanceKm} onChange={(e) => setCurrent({ ...current, distanceKm: parseFloat(e.target.value) || 0 })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" /></div>
            <div><label htmlFor="current-days" className="block text-sm font-medium text-slate-700 mb-1">Days per Week</label><input id="current-days" type="number" min="1" max="7" value={current.daysPerWeek} onChange={(e) => setCurrent({ ...current, daysPerWeek: parseInt(e.target.value, 10) || 1 })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" /></div>
            {isCar(current.vehicleType) && (
              <div><label htmlFor="current-eff" className="block text-sm font-medium text-slate-700 mb-1">Fuel Efficiency (km/L)</label><input id="current-eff" type="number" min="3" max="50" step="0.5" value={current.fuelEfficiency ?? 12} onChange={(e) => setCurrent({ ...current, fuelEfficiency: parseFloat(e.target.value) || 12 })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" /></div>
            )}
          </div>
        </Card>
        <Card className="border-emerald-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500" aria-hidden="true" /> Alternative Transport</h2>
          <div className="space-y-4">
            <div><label htmlFor="alt-vehicle" className="block text-sm font-medium text-slate-700 mb-1">Vehicle Type</label><select id="alt-vehicle" value={alternative.vehicleType} onChange={(e) => setAlternative({ ...alternative, vehicleType: e.target.value as EmissionsInput['vehicleType'] })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500">{vehicleTypes.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}</select></div>
            <div><label htmlFor="alt-distance" className="block text-sm font-medium text-slate-700 mb-1">One-way Distance (km)</label><input id="alt-distance" type="number" min="0.1" max="500" step="0.5" value={alternative.distanceKm} onChange={(e) => setAlternative({ ...alternative, distanceKm: parseFloat(e.target.value) || 0 })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" /></div>
            <div><label htmlFor="alt-days" className="block text-sm font-medium text-slate-700 mb-1">Days per Week</label><input id="alt-days" type="number" min="1" max="7" value={alternative.daysPerWeek} onChange={(e) => setAlternative({ ...alternative, daysPerWeek: parseInt(e.target.value, 10) || 1 })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" /></div>
            {alternative.vehicleType === 'carpool' && (
              <div><label htmlFor="alt-passengers" className="block text-sm font-medium text-slate-700 mb-1">Passengers Sharing Ride</label><input id="alt-passengers" type="number" min="2" max="6" value={alternative.passengers ?? 3} onChange={(e) => setAlternative({ ...alternative, passengers: parseInt(e.target.value, 10) || 2 })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" /></div>
            )}
          </div>
        </Card>
      </div>

      <div className="text-center mb-8"><Button onClick={handleCompare} loading={loading} size="lg" icon={<ArrowRight className="h-5 w-5" />}>Compare Emissions</Button></div>

      {error && <ErrorState message={error} onRetry={handleCompare} />}
      {loading && <LoadingSkeleton variant="card" className="h-96" />}

      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="text-center bg-emerald-50 border-emerald-200"><div className="text-3xl font-bold text-emerald-700">{result.percentReduction}%</div><div className="text-sm text-slate-600">Emissions Reduction</div></Card>
            <Card className="text-center bg-blue-50 border-blue-200"><div className="text-3xl font-bold text-blue-700">{result.savedYearlyKg} kg</div><div className="text-sm text-slate-600">CO₂ Saved Yearly</div></Card>
            <Card className="text-center bg-green-50 border-green-200"><TreePine className="h-6 w-6 text-green-600 mx-auto mb-1" aria-hidden="true" /><div className="text-3xl font-bold text-green-700">{result.equivalents.treesEquivalent}</div><div className="text-sm text-slate-600">Trees Equivalent</div></Card>
          </div>
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Emissions Comparison</h3>
            <p className="sr-only">Bar chart comparing daily, weekly, and monthly CO₂ emissions between current and alternative transport methods</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} label={{ value: 'kg CO₂', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                  <Tooltip formatter={(value) => [`${value ?? 0} kg CO₂`, '']} />
                  <Bar dataKey="current" name="Current" fill="#ef4444" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="alternative" name="Alternative" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2"><Info className="h-5 w-5 text-blue-500" aria-hidden="true" /> Calculation Methodology</h3>
            <p className="text-sm text-slate-600 mb-4">{result.current.methodology}</p>
            <h4 className="text-sm font-medium text-gray-900 mb-2">Assumptions:</h4>
            <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">{result.current.assumptions.map((a, i) => <li key={i}>{a}</li>)}</ul>
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200 mt-4">
              <p className="text-sm text-amber-800 flex items-start gap-2"><Info className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />{result.disclaimer}</p>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
