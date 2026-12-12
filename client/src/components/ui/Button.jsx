import React from 'react';
import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-sky-600 via-cyan-600 to-blue-600 dark:from-cyan-400 dark:via-cyan-400 dark:to-sky-400 text-white dark:text-slate-950 hover:brightness-110 shadow-lightGlow dark:shadow-glow font-semibold',
  secondary:
    'bg-sky-100/90 dark:bg-white/10 hover:bg-sky-200/90 dark:hover:bg-white/15 text-sky-900 dark:text-slate-100 border border-sky-300/80 dark:border-white/15 font-medium',
  danger:
    'bg-gradient-to-r from-rose-600 to-red-500 hover:brightness-110 text-white shadow-dangerGlow font-semibold',
  success:
    'bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-500 dark:to-teal-400 hover:brightness-110 text-white dark:text-slate-950 shadow-md font-semibold',
  warning:
    'bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white shadow-md font-semibold',
  ghost:
    'hover:bg-sky-100/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
