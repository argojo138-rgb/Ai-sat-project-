import React from 'react';
import { motion } from 'framer-motion';

const ACCENT_CLASSES = {
  cyan: 'text-sky-700 dark:text-cyan-300 bg-sky-500/15 dark:bg-cyan-400/15 border-sky-500/30 dark:border-cyan-400/30',
  danger: 'text-red-600 dark:text-red-400 bg-red-500/15 border-red-500/30',
  warning: 'text-amber-700 dark:text-amber-400 bg-amber-500/15 border-amber-500/30',
  safe: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  info: 'text-blue-700 dark:text-blue-400 bg-blue-500/15 border-blue-500/30',
};

const KpiCard = ({ title, value, subtitle, icon: Icon, tone = 'cyan', live = false, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, delay: index * 0.05, ease: 'easeOut' }}
      whileHover={{ y: -4, scale: 1.015, transition: { duration: 0.18 } }}
      className="glass-card relative overflow-hidden p-4 hover:border-sky-500/40 dark:hover:border-cyan-400/40 shadow-lightGlow dark:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {title}
            </p>
            {live && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <motion.div
            whileHover={{ rotate: 8, scale: 1.08 }}
            className={`rounded-xl border p-2.5 ${ACCENT_CLASSES[tone] || ACCENT_CLASSES.cyan}`}
          >
            <Icon className="h-5 w-5" />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default KpiCard;
