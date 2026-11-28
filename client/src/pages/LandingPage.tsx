import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wind, BarChart3, MessageSquare, Calendar, Shield, Leaf, FlaskConical, Users, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const features = [
  { icon: BarChart3, title: 'Real-Time AQI Dashboard', description: 'Monitor air quality with live data from OpenAQ. Track PM2.5, PM10, NO₂, SO₂, CO, and O₃ levels.', path: '/dashboard', color: 'bg-blue-50 text-blue-600' },
  { icon: MessageSquare, title: 'AI Air Quality Assistant', description: 'Get personalized advice powered by Google Gemini AI based on your location and current conditions.', path: '/assistant', color: 'bg-emerald-50 text-emerald-600' },
  { icon: Calendar, title: 'Smart Daily Routine', description: 'Generate pollution-adapted daily routines with AI-optimized schedules for your family.', path: '/routine', color: 'bg-purple-50 text-purple-600' },
  { icon: Shield, title: 'Indoor Air Advisor', description: 'Practical ventilation, filtration, and humidity guidance for every room in your home.', path: '/indoor', color: 'bg-orange-50 text-orange-600' },
  { icon: Leaf, title: 'Green Lifestyle Coach', description: 'Sustainable alternatives, weekly challenges, and emissions tracking with transparent calculations.', path: '/lifestyle', color: 'bg-green-50 text-green-600' },
  { icon: FlaskConical, title: 'Impact Simulator', description: 'Compare lifestyle choices and see the estimated emissions difference with detailed methodology.', path: '/simulator', color: 'bg-rose-50 text-rose-600' },
  { icon: Users, title: 'Family Protection', description: 'Age-appropriate guidance for children, adults, and older family members during pollution events.', path: '/family', color: 'bg-cyan-50 text-cyan-600' },
  { icon: BarChart3, title: 'Community Dashboard', description: 'Track community sustainability efforts and collective environmental impact.', path: '/community', color: 'bg-amber-50 text-amber-600' },
];

const stats = [
  { value: '6+', label: 'Pollutants Tracked' },
  { value: 'AI', label: 'Powered by Gemini' },
  { value: '24/7', label: 'Real-Time Data' },
  { value: '8+', label: 'Smart Modules' },
];

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-emerald-50 via-white to-slate-50 py-20 lg:py-32">
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-emerald-100/50 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-blue-100/30 blur-3xl" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700 mb-8">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Urban Air Quality Challenge
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight tracking-tight">
              Breathe Better.{' '}
              <span className="text-emerald-600">Live Smarter.</span>
              <br />Build a Cleaner Future.
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-6 text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              An AI-powered assistant that helps families and communities navigate urban air pollution with personalized, actionable recommendations.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/dashboard">
                <Button size="lg" icon={<Wind className="h-5 w-5" />}>
                  View Air Quality <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
              <Link to="/assistant">
                <Button variant="outline" size="lg" icon={<MessageSquare className="h-5 w-5" />}>
                  Ask AI Assistant
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-y border-slate-100" aria-label="Key statistics">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="text-center">
                <div className="text-3xl font-bold text-emerald-600">{stat.value}</div>
                <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50" aria-labelledby="features-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="features-heading" className="text-3xl sm:text-4xl font-bold text-gray-900">
              Everything You Need to <span className="text-emerald-600">Breathe Better</span>
            </h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              Comprehensive tools powered by AI and real environmental data to help you make informed decisions about air quality.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}>
                <Link to={feature.path}>
                  <Card hover className="h-full group cursor-pointer">
                    <div className={`inline-flex rounded-xl p-3 ${feature.color} mb-4`}>
                      <feature.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">{feature.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white" aria-labelledby="how-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="how-heading" className="text-3xl sm:text-4xl font-bold text-gray-900">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Share Your Location', desc: 'Allow location access or enter your city to get real-time air quality data from verified sources.' },
              { step: '2', title: 'Get AI-Powered Insights', desc: 'Google Gemini AI analyzes current conditions and your preferences to generate personalized recommendations.' },
              { step: '3', title: 'Take Action', desc: 'Follow daily routines, indoor air tips, and sustainable alternatives tailored to your situation.' },
            ].map((item, i) => (
              <motion.div key={item.step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xl mb-4">{item.step}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-emerald-600 to-emerald-700" aria-labelledby="cta-heading">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="cta-heading" className="text-3xl sm:text-4xl font-bold text-white mb-6">Start Breathing Better Today</h2>
          <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">Join the movement for cleaner air. Get personalized recommendations, track your impact, and protect your family.</p>
          <Link to="/dashboard">
            <Button variant="secondary" size="lg">Explore Dashboard <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
