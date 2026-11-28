/**
 * AIAdvicePanel — Shared display component for Gemini AI recommendations.
 *
 * Centralises loading skeleton, recoverable error state, demo-mode banner,
 * recommendation cards, and medical/environmental disclaimer rendering across
 * Indoor, Lifestyle, Family, and Routine pages.
 */
import { motion } from 'framer-motion';
import { Clock, Lightbulb } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { AIResponse } from '@/types';

/** Props for the {@link AIAdvicePanel} component. */
interface AIAdvicePanelProps {
  /** Parsed AI response payload, if available. */
  response: AIResponse | null;
  /** Whether an AI request is currently in flight. */
  loading: boolean;
  /** Error message to show when the request failed. */
  error: string | null;
  /** Optional callback triggered by the "Try Again" button on error. */
  onRetry?: () => void;
  /** Optional heading rendered above the response message. */
  title?: string;
  /** Whether to show time-of-day badges (useful for daily routines). */
  showSchedule?: boolean;
}

/**
 * Renders structured AI guidance with consistent loading, error, and demo states.
 */
export function AIAdvicePanel({
  response,
  loading,
  error,
  onRetry,
  title,
  showSchedule = false,
}: AIAdvicePanelProps) {
  if (loading) {
    return <LoadingSkeleton variant="card" className="h-64" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!response) {
    return null;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {response.isDemo && (
        <div className="mb-4">
          <DemoBanner />
        </div>
      )}
      <Card>
        {title && <h2 className="text-xl font-bold text-gray-900 mb-2">{title}</h2>}
        <p className="text-slate-700 mb-4">{response.message}</p>

        {response.recommendations && response.recommendations.length > 0 && (
          <div className="space-y-3">
            {response.recommendations.map((rec, i) => (
              <div
                key={`${rec.action}-${i}`}
                className="flex gap-3 items-start p-4 rounded-xl bg-emerald-50 border border-emerald-100"
              >
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
                  {showSchedule ? (
                    <Clock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Lightbulb className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {showSchedule && rec.when && (
                      <Badge variant="info" size="sm">
                        {rec.when}
                      </Badge>
                    )}
                    {rec.confidence && (
                      <Badge
                        variant={
                          rec.confidence === 'high'
                            ? 'success'
                            : rec.confidence === 'medium'
                              ? 'warning'
                              : 'danger'
                        }
                        size="sm"
                      >
                        {rec.confidence}
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm text-gray-900">{rec.action}</h3>
                  <p className="text-sm text-slate-600 mt-1">{rec.reason}</p>
                  {rec.benefit && (
                    <p className="text-xs text-emerald-700 mt-1">
                      <span aria-hidden="true">✅ </span>
                      {rec.benefit}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {response.disclaimer && (
          <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-3 mt-4">
            {response.disclaimer}
          </p>
        )}
      </Card>
    </motion.div>
  );
}
