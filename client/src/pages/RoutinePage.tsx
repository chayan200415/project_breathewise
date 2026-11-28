import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, Car, Dumbbell, Building2, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAQI } from '@/context/AQIContext';
import { generateRoutine } from '@/services/api';
import type { AIResponse, RoutinePreferences } from '@/types';

const commuteOptions = ['Car (Petrol)', 'Car (Diesel)', 'Motorcycle', 'Public Bus', 'Metro/Train', 'Bicycle', 'Walking', 'Work from Home'];
const scheduleOptions = ['6 AM – 2 PM', '9 AM – 5 PM', '10 AM – 6 PM', '12 PM – 8 PM', 'Night Shift', 'Flexible'];
const exerciseOptions = ['Morning outdoor run', 'Evening walk', 'Gym/Indoor', 'Yoga', 'Cycling', 'No regular exercise'];
const ageGroupOptions = ['Infants (0–2)', 'Children (3–12)', 'Teenagers (13–17)', 'Adults (18–60)', 'Older Adults (60+)'];

export default function RoutinePage() {
  const { aqiData } = useAQI();
  const [preferences, setPreferences] = useState<RoutinePreferences>({ commute: 'Car (Petrol)', workSchedule: '9 AM – 5 PM', exerciseHabits: 'Evening walk', householdSize: '2–4 people', ageGroups: ['Adults (18–60)'] });
  const [routine, setRoutine] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true); setError(null);
    try { setRoutine(await generateRoutine(aqiData, preferences)); } catch (err) { setError((err as Error).message); } finally { setLoading(false); }
  };

  const toggleAgeGroup = (group: string) => setPreferences((prev) => ({ ...prev, ageGroups: prev.ageGroups.includes(group) ? prev.ageGroups.filter((g) => g !== group) : [...prev.ageGroups, group] }));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><Calendar className="h-8 w-8 text-emerald-600" aria-hidden="true" /> Smart Daily Routine Planner</h1>
        <p className="text-slate-600 mt-1">Generate a personalized daily plan adapted to current air quality conditions.</p>
        {aqiData && <Badge variant={aqiData.aqi <= 100 ? 'success' : 'warning'} size="md">AQI: {aqiData.aqi} — {aqiData.location.city}</Badge>}
      </div>

      <Card className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Your Preferences</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="commute" className="block text-sm font-medium text-slate-700 mb-2"><Car className="inline h-4 w-4 mr-1" aria-hidden="true" /> Daily Commute</label>
            <select id="commute" value={preferences.commute} onChange={(e) => setPreferences({ ...preferences, commute: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent">{commuteOptions.map((o) => <option key={o}>{o}</option>)}</select>
          </div>
          <div>
            <label htmlFor="schedule" className="block text-sm font-medium text-slate-700 mb-2"><Building2 className="inline h-4 w-4 mr-1" aria-hidden="true" /> Work Schedule</label>
            <select id="schedule" value={preferences.workSchedule} onChange={(e) => setPreferences({ ...preferences, workSchedule: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent">{scheduleOptions.map((o) => <option key={o}>{o}</option>)}</select>
          </div>
          <div>
            <label htmlFor="exercise" className="block text-sm font-medium text-slate-700 mb-2"><Dumbbell className="inline h-4 w-4 mr-1" aria-hidden="true" /> Exercise Habits</label>
            <select id="exercise" value={preferences.exerciseHabits} onChange={(e) => setPreferences({ ...preferences, exerciseHabits: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent">{exerciseOptions.map((o) => <option key={o}>{o}</option>)}</select>
          </div>
          <div>
            <label htmlFor="household" className="block text-sm font-medium text-slate-700 mb-2"><Users className="inline h-4 w-4 mr-1" aria-hidden="true" /> Household Size</label>
            <select id="household" value={preferences.householdSize} onChange={(e) => setPreferences({ ...preferences, householdSize: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"><option>1 person</option><option>2–4 people</option><option>5+ people</option></select>
          </div>
        </div>
        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Age Groups in Household</label>
          <div className="flex flex-wrap gap-2">{ageGroupOptions.map((group) => <button key={group} onClick={() => toggleAgeGroup(group)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${preferences.ageGroups.includes(group) ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`} aria-pressed={preferences.ageGroups.includes(group)}>{group}</button>)}</div>
        </div>
        <div className="mt-8"><Button onClick={handleGenerate} loading={loading} size="lg" icon={<ArrowRight className="h-5 w-5" />}>Generate My Daily Routine</Button></div>
      </Card>

      {error && <ErrorState message={error} onRetry={handleGenerate} />}
      {loading && <LoadingSkeleton variant="card" className="h-96" />}

      {routine && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {routine.isDemo && <div className="mb-4"><DemoBanner /></div>}
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Your Personalized Routine</h2>
            <p className="text-slate-600 mb-6">{routine.message}</p>
            {routine.recommendations && (
              <div className="space-y-4">
                {routine.recommendations.map((rec, i) => (
                  <div key={i} className="flex gap-4 items-start p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center"><Clock className="h-5 w-5 text-emerald-600" aria-hidden="true" /></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1"><Badge variant="info" size="sm">{rec.when}</Badge><Badge variant={rec.confidence === 'high' ? 'success' : 'warning'} size="sm">{rec.confidence}</Badge></div>
                      <h3 className="font-semibold text-gray-900">{rec.action}</h3>
                      <p className="text-sm text-slate-600 mt-1">{rec.reason}</p>
                      <p className="text-sm text-emerald-700 mt-1">✅ {rec.benefit}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {routine.disclaimer && <p className="mt-6 text-xs text-slate-500 bg-slate-50 rounded-lg p-3">{routine.disclaimer}</p>}
          </Card>
        </motion.div>
      )}
    </div>
  );
}
