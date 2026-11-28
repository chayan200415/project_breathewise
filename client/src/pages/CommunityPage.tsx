import { Users, TrendingUp, Leaf, Target, TreePine, Globe } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { useAQI } from '@/context/AQIContext';

const communityStats = [
  { label: 'Active Participants', value: '—', note: 'Join to start tracking', icon: Users },
  { label: 'Challenges Completed', value: '—', note: 'Complete challenges to contribute', icon: Target },
  { label: 'CO₂ Saved (Estimated)', value: '—', note: 'Start your journey', icon: Leaf },
  { label: 'Trees Equivalent', value: '—', note: 'Based on community savings', icon: TreePine },
];

const trendData = [
  { month: 'Jun', avgAQI: 85 }, { month: 'Jul', avgAQI: 78 }, { month: 'Aug', avgAQI: 92 },
  { month: 'Sep', avgAQI: 105 }, { month: 'Oct', avgAQI: 145 }, { month: 'Nov', avgAQI: 210 },
];

const resources = [
  { title: 'Understanding AQI', description: 'Learn what AQI numbers mean and how they affect your health.', category: 'Education' },
  { title: 'Winter Smog Survival Guide', description: 'Practical tips for navigating severe winter pollution in Indian cities.', category: 'Guide' },
  { title: 'Green Commuting Handbook', description: 'How to reduce your transportation emissions without sacrificing convenience.', category: 'Transport' },
  { title: 'Indoor Air Quality 101', description: 'Everything you need to know about keeping your home air clean.', category: 'Health' },
];

export default function CommunityPage() {
  const { aqiData } = useAQI();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3"><Users className="h-8 w-8 text-emerald-600" aria-hidden="true" /> Community Impact Dashboard</h1>
        <p className="text-slate-600 mt-1">Track collective environmental impact and sustainability efforts.</p>
      </div>
      <DemoBanner source="Community features are in preview. Statistics shown are placeholder values, not real participation data." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 mb-8">
        {communityStats.map((stat) => (
          <Card key={stat.label} padding="sm" className="text-center">
            <stat.icon className="h-6 w-6 text-emerald-600 mx-auto mb-2" aria-hidden="true" />
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-slate-500">{stat.label}</div>
            <div className="text-xs text-slate-400 mt-1">{stat.note}</div>
          </Card>
        ))}
      </div>

      {aqiData && (
        <Card className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-blue-500" aria-hidden="true" /> Sample AQI Trend — {aqiData.location.city}</h2>
          <p className="text-sm text-slate-500 mb-4">Note: This chart shows sample trend data for demonstration. Real trends require historical data collection.</p>
          <p className="sr-only">Line chart showing sample monthly average AQI values from June through November</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip formatter={(value) => [`AQI: ${value ?? ''}`, 'Average']} />
                <Line type="monotone" dataKey="avgAQI" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <section aria-labelledby="resources-heading">
        <h2 id="resources-heading" className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Globe className="h-5 w-5 text-emerald-600" aria-hidden="true" /> Environmental Awareness Resources</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {resources.map((resource) => (
            <Card key={resource.title} hover padding="sm">
              <div className="flex items-start justify-between mb-2"><h3 className="font-semibold text-gray-900">{resource.title}</h3><Badge size="sm">{resource.category}</Badge></div>
              <p className="text-sm text-slate-600">{resource.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
