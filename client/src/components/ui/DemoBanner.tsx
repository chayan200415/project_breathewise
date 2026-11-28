/**
 * DemoBanner — Prominent alert shown whenever displayed data is sample/demo.
 *
 * Required by project guidelines: demo data must **never** be presented as live.
 * This banner is rendered on every page that uses `aqiData.isDemo === true`.
 */
import { AlertTriangle } from 'lucide-react';

/** Props for the {@link DemoBanner} component. */
interface DemoBannerProps {
  source?: string;
}

export function DemoBanner({ source }: DemoBannerProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2 text-sm text-amber-800" role="status" aria-label="Demo mode indicator">
      <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <span>
        <strong>Demo Mode:</strong> {source || 'Showing sample data for demonstration purposes. This is not live data.'}
      </span>
    </div>
  );
}
