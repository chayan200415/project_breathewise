import { useState } from 'react';
import { motion } from 'framer-motion';
import { Leaf, Bike, Recycle, Zap, Trophy, CheckCircle2, Lightbulb } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAQI } from '@/context/AQIContext';
import { getGreenLifestyle } from '@/services/api';
import type { AIResponse } from '@/types';

const challenges = [
  { id: 1, title: 'Car-Free Monday', description: 'Use public transport, cycle, or walk for all trips today.', impact: 'Saves ~3.8 kg CO₂', category: 'Transport', icon: Bike, difficulty: 'Easy' },
  { id: 2, title: 'Zero-Waste Lunch', description: 'Pack lunch in reusable containers. No single-use plastics.', impact: 'Reduces ~0.5 kg waste', category: 'Waste', icon: Recycle, difficulty: 'Easy' },
  { id: 3, title: 'Energy Audit Hour', description: 'Turn off all unnecessary lights and appliances for 1 hour.', impact: 'Saves ~0.3 kWh', category: 'Energy', icon: Zap, difficulty: 'Easy' },
  { id: 4, title: 'Plant-Based Day', description: 'Eat only plant-based meals today.', impact: 'Saves ~3.6 kg CO₂', category: 'Food', icon: Leaf, difficulty: 'Medium' },
  { id: 5, title: 'Carpool Week', description: 'Share your commute with a colleague for the whole week.', impact: 'Saves ~9.6 kg CO₂/week', category: 'Transport', icon: Bike, difficulty: 'Medium' },
  { id: 6, title: 'Digital Declutter', description: 'Delete unnecessary emails and cloud files. Data centers use energy too.', impact: 'Awareness building', category: 'Energy', icon: Lightbulb, difficulty: 'Easy' },
];

const sustainableTips = [
  { title: 'Public Transportation', description: 'Switching from a personal car to public transit can reduce your commute emissions by up to 85%.', icon: '🚌', impact: 'High' },
  { title: 'Carpooling', description: 'Sharing rides with 2 others cuts per-person emissions by approximately 67%.', icon: '🚗', impact: 'High' },
  { title: 'Energy-Efficient Appliances', description: 'BEE 5-star rated appliances use 30-50% less electricity than older models.', icon: '⚡', impact: 'Medium' },
  { title: 'Reduce, Reuse, Recycle', description: 'Waste decomposition in landfills produces methane, a potent greenhouse gas.', icon: '♻️', impact: 'Medium' },
  { title: 'Walk or Cycle When AQI Permits', description: 'Zero-emission transport that also improves your health. Check AQI first.', icon: '🚶', impact: 'Medium' },
  { title: 'LED Lighting', description: 'LED bulbs use up to 75% less energy and last 25x longer than incandescent bulbs.', icon: '💡', impact: 'Low' },
];

export default function LifestylePage() {
  const { aqiData } = useAQI();
  const [completedChallenges, setCompletedChallenges] = useState<Set<number>>(new Set());
  const [aiAdvice, setAiAdvice] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentHabits, setCurrentHabits] = useState('');

  const toggleChallenge = (id: number) =>
    setCompletedChallenges((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const handleGetAdvice = async () => {
    setLoading(true);
    try { setAiAdvice(await getGreenLifestyle(aqiData, currentHabits, 'Reduce carbon footprint')); } catch { setAiAdvice(null); } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><Leaf className="h-8 w-8 text-emerald-600" aria-hidden="true" /> Green Lifestyle Coach</h1>
        <p className="text-slate-600 mt-1">Sustainable alternatives and environmental challenges to reduce your footprint.</p>
      </div>

      <section className="mb-10" aria-labelledby="challenges-heading">
        <h2 id="challenges-heading" className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Trophy className="h-6 w-6 text-amber-500" aria-hidden="true" /> Weekly Challenges</h2>
        <p className="text-slate-600 mb-4">Complete challenges to build sustainable habits. {completedChallenges.size}/{challenges.length} completed.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {challenges.map((ch) => {
            const done = completedChallenges.has(ch.id);
            return (
              <Card key={ch.id} hover className={done ? 'border-emerald-200 bg-emerald-50' : ''}>
                <div className="flex items-start justify-between mb-3">
                  <div className="rounded-xl bg-emerald-100 p-2"><ch.icon className="h-5 w-5 text-emerald-600" aria-hidden="true" /></div>
                  <Badge variant={ch.difficulty === 'Easy' ? 'success' : 'warning'} size="sm">{ch.difficulty}</Badge>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{ch.title}</h3>
                <p className="text-sm text-slate-600 mb-3">{ch.description}</p>
                <p className="text-xs text-emerald-700 mb-3">Impact: {ch.impact}</p>
                <Button variant={done ? 'primary' : 'outline'} size="sm" fullWidth onClick={() => toggleChallenge(ch.id)} icon={done ? <CheckCircle2 className="h-4 w-4" /> : undefined}>{done ? 'Completed!' : 'Mark Complete'}</Button>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mb-10" aria-labelledby="tips-heading">
        <h2 id="tips-heading" className="text-xl font-bold text-gray-900 mb-4">Sustainable Alternatives</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sustainableTips.map((tip) => (
            <Card key={tip.title} padding="sm">
              <div className="flex items-start gap-3">
                <span className="text-2xl" aria-hidden="true">{tip.icon}</span>
                <div>
                  <div className="flex items-center gap-2 mb-1"><h3 className="font-semibold text-gray-900 text-sm">{tip.title}</h3><Badge variant={tip.impact === 'High' ? 'success' : tip.impact === 'Medium' ? 'warning' : 'default'} size="sm">{tip.impact} Impact</Badge></div>
                  <p className="text-sm text-slate-600">{tip.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="ai-advice-heading">
        <h2 id="ai-advice-heading" className="text-xl font-bold text-gray-900 mb-4">Personalized AI Guidance</h2>
        <Card>
          <label htmlFor="current-habits" className="block text-sm font-medium text-slate-700 mb-2">Describe your current habits (optional)</label>
          <textarea id="current-habits" value={currentHabits} onChange={(e) => setCurrentHabits(e.target.value)} rows={3} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 mb-4 focus:ring-2 focus:ring-emerald-500 resize-none" placeholder="e.g., I drive to work alone (20km), use AC all day, eat meat daily..." />
          <Button onClick={handleGetAdvice} loading={loading} icon={<Lightbulb className="h-4 w-4" />}>Get Personalized Tips</Button>
        </Card>
        {loading && <div className="mt-4"><LoadingSkeleton variant="card" className="h-48" /></div>}
        {aiAdvice && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            {aiAdvice.isDemo && <div className="mb-4"><DemoBanner /></div>}
            <Card>
              <p className="text-slate-700 mb-4">{aiAdvice.message}</p>
              {aiAdvice.recommendations?.map((rec, i) => <div key={i} className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 mb-3"><h4 className="font-semibold text-sm">{rec.action}</h4><p className="text-sm text-slate-600 mt-1">{rec.reason}</p></div>)}
              {aiAdvice.disclaimer && <p className="text-xs text-slate-500 mt-4">{aiAdvice.disclaimer}</p>}
            </Card>
          </motion.div>
        )}
      </section>
    </div>
  );
}
