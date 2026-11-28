/**
 * ErrorState — Empty-state card shown when an API call fails or returns no data.
 *
 * Supports three visual variants: `error` (default), `offline`, and `empty`.
 * An optional retry callback adds a "Try Again" button.
 */
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from './Button';

/** Props for the {@link ErrorState} component. */
interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  variant?: 'error' | 'offline' | 'empty';
}

export function ErrorState({ title, message, onRetry, variant = 'error' }: ErrorStateProps) {
  const Icon = variant === 'offline' ? WifiOff : AlertTriangle;
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center" role="alert">
      <div className="rounded-full bg-red-50 p-4 mb-4">
        <Icon className="h-8 w-8 text-red-500" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-charcoal mb-2">{title || 'Something went wrong'}</h3>
      <p className="text-slate-600 mb-6 max-w-md">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} icon={<RefreshCw className="h-4 w-4" />}>
          Try Again
        </Button>
      )}
    </div>
  );
}
