/**
 * Badge — Small inline label for status, categories, and confidence levels.
 *
 * Supports six colour variants (`default`, `success`, `warning`, `danger`,
 * `info`, `purple`) and two sizes (`sm`, `md`). An optional leading icon
 * can be passed.
 */
import clsx from 'clsx';
import type { ReactNode } from 'react';

/** Props for the {@link Badge} component. */
interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  size?: 'sm' | 'md';
  icon?: ReactNode;
}

const variantStyles = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
};

export function Badge({ children, variant = 'default', size = 'sm', icon }: BadgeProps) {
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 rounded-full font-medium',
      variantStyles[variant],
      size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
    )}>
      {icon}
      {children}
    </span>
  );
}
