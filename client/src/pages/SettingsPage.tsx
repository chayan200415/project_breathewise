/**
 * SettingsPage — User profile, AQI standard, and local preferences persistence.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, User, Bell, Shield, Info, Save, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAQI } from '@/context/AQIContext';

interface SavedSettings {
  name: string;
  location: string;
  commuteMethod: string;
  notifications: boolean;
  demoMode: boolean;
  aqiStandard: 'India NAQI' | 'US EPA';
}

function loadSavedSettings(): SavedSettings {
  const defaults: SavedSettings = {
    name: '',
    location: '',
    commuteMethod: 'Car (Petrol)',
    notifications: true,
    demoMode: false,
    aqiStandard: 'India NAQI',
  };
  try {
    const raw = localStorage.getItem('breathewise-profile');
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {
    // Ignore storage read error
  }
  return defaults;
}

/** Settings page component. */
export default function SettingsPage() {
  const { setStandard, fetchByCity } = useAQI();
  const [profile, setProfile] = useState<SavedSettings>(loadSavedSettings);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('breathewise-profile', JSON.stringify(profile));
    const std = profile.aqiStandard === 'India NAQI' ? 'india' : 'epa';
    setStandard(std);
    if (profile.location.trim().length >= 2) {
      void fetchByCity(profile.location.trim(), std);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><Settings className="h-8 w-8 text-emerald-600" aria-hidden="true" /> Settings</h1>
        <p className="text-slate-600 mt-1">Customize your BreatheWise AI experience.</p>
      </div>
      <div className="space-y-6">
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><User className="h-5 w-5 text-emerald-600" aria-hidden="true" /> Profile</h2>
          <div className="space-y-4">
            <div><label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Display Name</label><input id="name" type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" placeholder="Your name" /></div>
            <div><label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">Default Location</label><input id="location" type="text" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500" placeholder="City name" /></div>
            <div><label htmlFor="commute" className="block text-sm font-medium text-slate-700 mb-1">Default Commute Method</label><select id="commute" value={profile.commuteMethod} onChange={(e) => setProfile({ ...profile, commuteMethod: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500"><option>Car (Petrol)</option><option>Car (Diesel)</option><option>Motorcycle</option><option>Public Bus</option><option>Metro/Train</option><option>Bicycle</option><option>Walking</option></select></div>
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Bell className="h-5 w-5 text-emerald-600" aria-hidden="true" /> Preferences</h2>
          <div className="space-y-4">
            <div><label htmlFor="aqi-standard" className="block text-sm font-medium text-slate-700 mb-1">AQI Standard</label><select id="aqi-standard" value={profile.aqiStandard} onChange={(e) => setProfile({ ...profile, aqiStandard: e.target.value as 'India NAQI' | 'US EPA' })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 focus:ring-2 focus:ring-emerald-500"><option value="India NAQI">India NAQI</option><option value="US EPA">US EPA</option></select></div>
            <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={profile.demoMode} onChange={(e) => setProfile({ ...profile, demoMode: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" /><span className="text-sm text-gray-900">Enable Demo Mode (use sample data without API keys)</span></label>
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Info className="h-5 w-5 text-emerald-600" aria-hidden="true" /> About</h2>
          <div className="text-sm text-slate-600 space-y-2">
            <p><strong>BreatheWise AI</strong> v1.0.0</p>
            <p>Built for the Urban Air Quality Challenge hackathon.</p>
            <p>Powered by Google Gemini AI, Open-Meteo, OpenAQ, and OpenWeatherMap.</p>
            <p className="text-xs text-slate-400 mt-4">This application provides general environmental guidance, not medical advice.</p>
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Shield className="h-5 w-5 text-emerald-600" aria-hidden="true" /> Privacy</h2>
          <div className="text-sm text-slate-600 space-y-2">
            <p>Your data is stored locally in your browser. We do not collect personal health information.</p>
            <p>Location data is used only to fetch air quality information and is not stored on our servers.</p>
            <p>Chat conversations with the AI assistant are not permanently stored.</p>
          </div>
        </Card>
        <div className="flex items-center gap-4">
          <Button onClick={handleSave} icon={<Save className="h-4 w-4" />}>Save Settings</Button>
          {saved && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-emerald-600 flex items-center gap-1 text-sm"><CheckCircle2 className="h-4 w-4" /> Settings saved!</motion.span>}
        </div>
      </div>
    </div>
  );
}
