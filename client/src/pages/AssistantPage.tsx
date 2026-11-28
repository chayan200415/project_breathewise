import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, AlertTriangle, Bot, User, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAQI } from '@/context/AQIContext';
import { sendChatMessage } from '@/services/api';
import { generateId } from '@/utils/aqi';
import type { ChatMessage, Recommendation } from '@/types';

const suggestedQuestions = [
  'Is it safe to exercise outside today?',
  'Should I open my windows right now?',
  'How can I protect my family from winter smog?',
  'What should I do when PM2.5 is high?',
  'What is the cleanest way to commute?',
  'How can I improve indoor air quality?',
  'What air purifier should I use?',
  'Is it safe for children to play outside?',
];

function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 mt-2">
      <div className="flex items-start gap-3">
        <Lightbulb className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="font-semibold text-gray-900 text-sm">{rec.action}</h4>
            <Badge variant={rec.confidence === 'high' ? 'success' : rec.confidence === 'medium' ? 'warning' : 'danger'} size="sm">{rec.confidence} confidence</Badge>
          </div>
          <p className="text-sm text-slate-600 mb-2">{rec.reason}</p>
          <div className="flex flex-wrap gap-4 text-xs text-slate-500">
            <span>⏰ {rec.when}</span>
            <span>✅ {rec.benefit}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AssistantPage() {
  const { aqiData } = useAQI();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (text?: string) => {
    const message = text || input.trim();
    if (!message || loading) return;
    const userMsg: ChatMessage = { id: generateId(), role: 'user', content: message, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const history = messages.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: m.content }));
      const response = await sendChatMessage(message, aqiData, history);
      setMessages((prev) => [...prev, { id: generateId(), role: 'assistant', content: response.message, recommendations: response.recommendations, disclaimer: response.disclaimer, timestamp: new Date(), isDemo: response.isDemo }]);
    } catch {
      setMessages((prev) => [...prev, { id: generateId(), role: 'assistant', content: 'I apologize, but I encountered an error. Please try again.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col" style={{ height: 'calc(100vh - 10rem)' }}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-emerald-600" aria-hidden="true" /> AI Air Quality Assistant
        </h1>
        <p className="text-slate-600 mt-1">Ask questions about air quality, health precautions, and sustainable living.</p>
        {aqiData && <div className="mt-2"><Badge variant={aqiData.aqi <= 100 ? 'success' : aqiData.aqi <= 200 ? 'warning' : 'danger'}>Current AQI: {aqiData.aqi} — {aqiData.location.city}</Badge></div>}
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto rounded-2xl bg-white border border-slate-200 p-4 space-y-4 mb-4" role="log" aria-label="Chat messages" aria-live="polite">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Bot className="h-16 w-16 text-emerald-200 mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">How can I help you breathe better?</h2>
            <p className="text-slate-500 mb-6">Ask me anything about air quality, health precautions, or sustainable living.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestedQuestions.slice(0, 4).map((q) => (
                <button key={q} type="button" onClick={() => handleSend(q)} className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-medium hover:bg-emerald-100 transition-colors text-left">{q}</button>
              ))}
            </div>
          </div>
        )}
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><Bot className="h-4 w-4 text-emerald-700" aria-hidden="true" /></div>}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-50 text-gray-900'}`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                {msg.recommendations?.map((rec, i) => <RecommendationCard key={i} rec={rec} />)}
                {msg.disclaimer && <p className="mt-3 text-xs text-slate-500 flex items-start gap-1"><AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" aria-hidden="true" />{msg.disclaimer}</p>}
                {msg.isDemo && <div className="mt-2"><Badge variant="warning" size="sm">Demo Response</Badge></div>}
              </div>
              {msg.role === 'user' && <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center"><User className="h-4 w-4 text-white" aria-hidden="true" /></div>}
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="flex gap-3"><div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0"><Bot className="h-4 w-4 text-emerald-700" /></div><div className="bg-slate-50 rounded-2xl px-4 py-3"><div className="flex gap-1"><span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" /><span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} /><span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} /></div></div></div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {messages.length > 0 && messages.length < 6 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-2">
          {suggestedQuestions.slice(4).map((q) => <button key={q} type="button" onClick={() => handleSend(q)} className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium hover:bg-emerald-50 hover:text-emerald-700 transition-colors">{q}</button>)}
        </div>
      )}

      <div className="flex gap-3 items-center">
        <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} placeholder="Ask about air quality, health tips, or sustainable living..." className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-white text-gray-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500" aria-label="Type your message" disabled={loading} />
        <Button onClick={() => handleSend()} loading={loading} disabled={!input.trim()} icon={<Send className="h-4 w-4" />} aria-label="Send message">Send</Button>
      </div>
    </div>
  );
}
