/**
 * LoadingSkeleton — Animated placeholder rendered while content is loading.
 *
 * Three variants: `text` (horizontal bars), `card` (large rectangle), and
 * `circle` (avatar placeholder). Includes `role="status"` and `sr-only` text
 * for screen-reader accessibility.
 */
import clsx from 'clsx';

/** Props for the {@link LoadingSkeleton} component. */
interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
  variant?: 'text' | 'card' | 'circle';
}

export function LoadingSkeleton({ className, lines = 1, variant = 'text' }: LoadingSkeletonProps) {
  if (variant === 'card') {
    return (
      <div className={clsx('skeleton h-48 w-full', className)} role="status" aria-label="Loading content">
        <span className="sr-only">Loading...</span>
      </div>
    );
  }
  if (variant === 'circle') {
    return (
      <div className={clsx('skeleton h-12 w-12 rounded-full', className)} role="status" aria-label="Loading">
        <span className="sr-only">Loading...</span>
      </div>
    );
  }
  return (
    <div role="status" aria-label="Loading content" className="space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={clsx('skeleton h-4', i === lines - 1 ? 'w-3/4' : 'w-full', className)} />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}
