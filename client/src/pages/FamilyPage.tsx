import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Baby, GraduationCap, User, Heart, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAQI } from '@/context/AQIContext';
import { getFamilyProtection } from '@/services/api';
import type { AIResponse } from '@/types';

const ageGroups = [
  { id: 'infants', label: 'Infants (0–2 years)', icon: Baby, tips: ['Keep indoor air filtered at all times', 'Avoid outdoor exposure when AQI > 100', 'Use humidifier to prevent dry airways', 'Never use air fresheners or aerosols near infants'] },
  { id: 'children', label: 'Children (3–12 years)', icon: GraduationCap, tips: ['Limit outdoor play when AQI > 150', 'Ensure school has indoor air filtration', 'Teach children to wash hands and face after outdoor play', 'Keep car windows closed during commute'] },
  { id: 'adults', label: 'Adults (18–60)', icon: User, tips: ['Wear N95 mask during commute on high AQI days', 'Exercise indoors when AQI > 100', 'Stay hydrated to help body manage pollutant exposure', 'Monitor AQI before outdoor activities'] },
  { id: 'seniors', label: 'Older Adults (60+)', icon: Heart, tips: ['Avoid all outdoor exertion when AQI > 150', 'Keep emergency medications accessible', 'Maintain indoor air purifier in bedroom', 'Stay in touch with healthcare provider during severe pollution'] },
];

const emergencyProtocol = [
  { level: 'AQI > 300', severity: 'Emergency', threshold: 300, actions: ['Stay indoors completely', 'Seal windows and doors', 'Run all air purifiers on maximum', 'Wear N95 mask even indoors if no purifier', 'Monitor for breathing difficulty', 'Contact doctor if symptoms worsen'] },
  { level: 'AQI > 200', severity: 'Very High Alert', threshold: 200, actions: ['Avoid all outdoor activity', 'Keep windows closed', 'Run air purifiers', 'Limit cooking that produces smoke'] },
  { level: 'AQI > 150', severity: 'High Alert', threshold: 150, actions: ['Sensitive groups stay indoors', 'Limit outdoor exercise', 'Use N95 mask outdoors', 'Run air purifier in living spaces'] },
];

export default function FamilyPage() {
  const { aqiData } = useAQI();
  const [selectedGroups, setSelectedGroups] = useState<string[]>(['adults']);
  const [concerns, setConcerns] = useState('');
  const [advice, setAdvice] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleGroup = (id: string) => setSelectedGroups((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);

  const handleGetAdvice = async () => {
    setLoading(true);
    try { const labels = selectedGroups.map((id) => ageGroups.find((g) => g.id === id)?.label || id); setAdvice(await getFamilyProtection(aqiData, labels, concerns)); } catch { setAdvice(null); } finally { setLoading(false); }
  };

  const aqi = aqiData?.aqi || 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><Shield className="h-8 w-8 text-emerald-600" aria-hidden="true" /> Family Protection Center</h1>
        <p className="text-slate-600 mt-1">Age-appropriate protection guidance for every family member.</p>
        {aqiData && <Badge variant={aqi <= 100 ? 'success' : aqi <= 200 ? 'warning' : 'danger'} size="md">Current AQI: {aqi}</Badge>}
      </div>

      {aqi > 150 && (
        <Card className="mb-8 border-red-200 bg-red-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-red-800 mb-2">⚠️ High Pollution Alert</h2>
              {emergencyProtocol.filter((p) => aqi > p.threshold).slice(0, 1).map((protocol) => (
                <div key={protocol.level}>
                  <Badge variant="danger">{protocol.level} — {protocol.severity}</Badge>
                  <ul className="mt-2 space-y-1">{protocol.actions.map((action) => <li key={action} className="text-sm text-red-700 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" /> {action}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <section className="mb-8" aria-labelledby="age-groups-heading">
        <h2 id="age-groups-heading" className="text-xl font-bold text-gray-900 mb-4">Protection by Age Group</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {ageGroups.map((group) => (
            <Card key={group.id} hover className={selectedGroups.includes(group.id) ? 'ring-2 ring-emerald-500' : ''}>
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-xl bg-emerald-100 p-2.5"><group.icon className="h-6 w-6 text-emerald-600" aria-hidden="true" /></div>
                <div>
                  <h3 className="font-semibold text-gray-900">{group.label}</h3>
                  <button onClick={() => toggleGroup(group.id)} className={`text-xs font-medium ${selectedGroups.includes(group.id) ? 'text-emerald-600' : 'text-slate-400'}`} aria-pressed={selectedGroups.includes(group.id)}>{selectedGroups.includes(group.id) ? '✓ Selected' : 'Select for advice'}</button>
                </div>
              </div>
              <ul className="space-y-2">{group.tips.map((tip) => <li key={tip} className="text-sm text-slate-600 flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" aria-hidden="true" />{tip}</li>)}</ul>
            </Card>
          ))}
        </div>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Get Personalized Family Advice</h2>
        <label htmlFor="family-concerns" className="block text-sm text-slate-700 mb-2">Any specific concerns? (optional)</label>
        <textarea id="family-concerns" value={concerns} onChange={(e) => setConcerns(e.target.value)} rows={2} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 mb-4 focus:ring-2 focus:ring-emerald-500 resize-none" placeholder="e.g., My child has asthma, my parents live with us..." />
        <Button onClick={handleGetAdvice} loading={loading} disabled={selectedGroups.length === 0} icon={<ArrowRight className="h-4 w-4" />}>Get Family Protection Plan</Button>
      </Card>

      {loading && <div className="mt-6"><LoadingSkeleton variant="card" className="h-64" /></div>}
      {advice && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          {advice.isDemo && <div className="mb-4"><DemoBanner /></div>}
          <Card>
            <p className="text-slate-700 mb-4">{advice.message}</p>
            {advice.recommendations?.map((rec, i) => <div key={i} className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 mb-3"><h4 className="font-semibold text-sm">{rec.action}</h4><p className="text-sm text-slate-600 mt-1">{rec.reason}</p><p className="text-xs text-emerald-700 mt-1">✅ {rec.benefit}</p></div>)}
            {advice.disclaimer && <p className="text-xs text-slate-500 mt-4">{advice.disclaimer}</p>}
          </Card>
        </motion.div>
      )}
    </div>
  );
}
