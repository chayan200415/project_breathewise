import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, CheckCircle2, AlertTriangle, Lightbulb, Wind } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAQI } from '@/context/AQIContext';
import { getIndoorAdvice } from '@/services/api';
import type { AIResponse } from '@/types';

const rooms = ['Living Room', 'Bedroom', 'Kitchen', 'Nursery/Kids Room', 'Home Office', 'Bathroom'];
const concerns = ['Ventilation', 'Air Purifier Selection', 'Humidity Control', 'Cooking Smoke', 'Dust Management', 'Mold Prevention'];

const checklist = [
  { category: 'Ventilation', items: [
    { text: 'Check outdoor AQI before opening windows', critical: true },
    { text: 'Use exhaust fans in kitchen and bathrooms', critical: true },
    { text: 'Keep windows closed when AQI > 150', critical: true },
    { text: 'Ventilate briefly during low-pollution hours (early morning)', critical: false },
    { text: 'Seal gaps around windows and doors during severe pollution', critical: false },
  ]},
  { category: 'Air Filtration & Maintenance', items: [
    { text: 'Use True HEPA (H13/H14) air purifier sized for room area', critical: true },
    { text: 'Vacuum pre-filter every 2–4 weeks; replace HEPA filter every 6–12 months', critical: true },
    { text: 'Run purifier on highest setting during high AQI', critical: false },
    { text: 'Keep purifier away from walls (30cm clearance)', critical: false },
    { text: 'Note: Houseplants cannot replace proper air filtration or ventilation', critical: true },
  ]},
  { category: 'Humidity & Dust', items: [
    { text: 'Maintain indoor humidity between 30–50%', critical: false },
    { text: 'Use damp cloth for dusting (not dry dusting)', critical: false },
    { text: 'Vacuum with HEPA filter weekly', critical: false },
    { text: 'Wash bedding in hot water weekly', critical: false },
  ]},
  { category: 'Cooking & Sources', items: [
    { text: 'Always use exhaust fan while cooking', critical: true },
    { text: 'Avoid deep frying without proper ventilation', critical: true },
    { text: 'Do not burn candles or incense during high pollution', critical: false },
    { text: 'Avoid smoking indoors', critical: true },
    { text: 'Use low-VOC cleaning products', critical: false },
  ]},
];

export default function IndoorPage() {
  const { aqiData } = useAQI();
  const [selectedRoom, setSelectedRoom] = useState('Living Room');
  const [roomAreaSqFt, setRoomAreaSqFt] = useState(200);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);
  const [advice, setAdvice] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const handleGetAdvice = async () => {
    setLoading(true);
    try { setAdvice(await getIndoorAdvice(aqiData, selectedRoom, selectedConcerns.join(', '))); } catch { setAdvice(null); } finally { setLoading(false); }
  };

  const toggleCheck = (item: string) =>
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(item)) {
        next.delete(item);
      } else {
        next.add(item);
      }
      return next;
    });

  const aqi = aqiData?.aqi || 0;
  const ventilationSafe = aqi <= 100;
  // Recommended CADR in m³/h for ~4-5 air changes per hour (assuming 9ft / 2.74m ceiling)
  const recommendedCadrM3h = Math.round(roomAreaSqFt * 0.0929 * 2.74 * 4.5);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><Home className="h-8 w-8 text-emerald-600" aria-hidden="true" /> Indoor Air Quality Advisor</h1>
        <p className="text-slate-600 mt-1">Practical indoor protection strategies based on current outdoor conditions.</p>
      </div>

      {aqiData && (
        <Card className={`mb-6 ${ventilationSafe ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
          <div className="flex items-center gap-4">
            {ventilationSafe ? <CheckCircle2 className="h-8 w-8 text-emerald-600 flex-shrink-0" aria-hidden="true" /> : <AlertTriangle className="h-8 w-8 text-red-600 flex-shrink-0" aria-hidden="true" />}
            <div>
              <h2 className="font-semibold text-lg">{ventilationSafe ? '✅ Safe to Ventilate' : '⚠️ Keep Windows Closed'}</h2>
              <p className="text-sm text-slate-600">Current AQI is {aqi} ({aqiData.category}). {ventilationSafe ? 'You can open windows for natural ventilation.' : 'Outdoor air quality is poor. Keep windows and doors closed, run your air purifier.'}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Purifier Sizing Calculator */}
      <Card className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Wind className="h-5 w-5 text-emerald-600" aria-hidden="true" /> HEPA Purifier Sizing Estimator
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <label htmlFor="room-area" className="block text-sm font-medium text-slate-700 mb-2">
              Room Floor Area: <strong>{roomAreaSqFt} sq. ft.</strong> ({Math.round(roomAreaSqFt * 0.0929)} m²)
            </label>
            <input
              id="room-area"
              type="range"
              min="80"
              max="600"
              step="20"
              value={roomAreaSqFt}
              onChange={(e) => setRoomAreaSqFt(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
            <div className="text-sm text-slate-600">Recommended Minimum CADR (4.5 ACH):</div>
            <div className="text-2xl font-bold text-emerald-700">{recommendedCadrM3h} m³/h</div>
            <p className="text-xs text-slate-500 mt-1">Choose True HEPA H13/H14 + Activated Carbon filter for particulates and odors/VOCs.</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Indoor Air Checklist</h2>
          <div className="space-y-6">
            {checklist.map((section) => (
              <Card key={section.category}>
                <h3 className="font-semibold text-gray-900 mb-3">{section.category}</h3>
                <div className="space-y-2">
                  {section.items.map((item) => (
                    <label key={item.text} className="flex items-start gap-3 cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors">
                      <input type="checkbox" checked={checkedItems.has(item.text)} onChange={() => toggleCheck(item.text)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                      <span className={`text-sm ${checkedItems.has(item.text) ? 'line-through text-slate-400' : 'text-gray-900'}`}>
                        {item.text} {item.critical && <Badge variant="danger" size="sm">Important</Badge>}
                      </span>
                    </label>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">AI Room Advisor</h2>
          <Card className="mb-6">
            <label htmlFor="room-select" className="block text-sm font-medium text-slate-700 mb-2">Select Room</label>
            <select id="room-select" value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 mb-4 focus:ring-2 focus:ring-emerald-500">{rooms.map((r) => <option key={r}>{r}</option>)}</select>
            <label className="block text-sm font-medium text-slate-700 mb-2">Specific Concerns</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {concerns.map((c) => <button key={c} type="button" onClick={() => setSelectedConcerns((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c])} className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedConcerns.includes(c) ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`} aria-pressed={selectedConcerns.includes(c)}>{c}</button>)}
            </div>
            <Button onClick={handleGetAdvice} loading={loading} fullWidth icon={<Lightbulb className="h-4 w-4" />}>Get Personalized Advice</Button>
          </Card>
          {loading && <LoadingSkeleton variant="card" className="h-64" />}
          {advice && !loading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {advice.isDemo && <div className="mb-4"><DemoBanner /></div>}
              <Card>
                <p className="text-slate-700 mb-4">{advice.message}</p>
                {advice.recommendations?.map((rec, i) => <div key={i} className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 mb-3"><h4 className="font-semibold text-sm text-gray-900">{rec.action}</h4><p className="text-sm text-slate-600 mt-1">{rec.reason}</p><p className="text-xs text-emerald-700 mt-1">✅ {rec.benefit}</p></div>)}
                {advice.disclaimer && <p className="text-xs text-slate-500 mt-4">{advice.disclaimer}</p>}
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
