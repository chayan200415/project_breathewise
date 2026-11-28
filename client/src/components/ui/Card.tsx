/**
 * Card — Container component with optional glass morphism, hover lift, and
 * configurable padding. Renders as `<div>`, `<article>`, or `<section>`.
 */
import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

/** Props for the {@link Card} component. */
interface CardProps {
  children: ReactNode;
  className?: string;
  glass?: boolean;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  as?: 'div' | 'article' | 'section';
}

const paddingMap = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' };

export function Card({ children, className, glass, hover, padding = 'md', as: Component = 'div' }: CardProps) {
  const baseClasses = clsx(
    'rounded-2xl border',
    glass ? 'glass' : 'bg-white border-slate-200',
    hover && 'transition-shadow hover:shadow-lg',
    paddingMap[padding],
    className
  );

  if (hover) {
    return (
      <motion.div
        className={baseClasses}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2 }}
        role={Component === 'article' ? 'article' : undefined}
      >
        {children}
      </motion.div>
    );
  }

  return <Component className={baseClasses}>{children}</Component>;
}
