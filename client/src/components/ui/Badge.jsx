import React from 'react';

const TONES = {
  critical: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
  danger: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30',
  high: 'bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30',
  warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  safe: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  success: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  info: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  cyan: 'bg-sky-500/15 dark:bg-cyan-500/20 text-sky-700 dark:text-cyan-300 border-sky-500/30 dark:border-cyan-500/30',
  neutral: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
};

const Badge = ({ children, tone = 'neutral', pulse = false, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize transition-colors ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;
