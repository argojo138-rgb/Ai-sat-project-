import React from 'react';
import { motion } from 'framer-motion';

const Card = ({ children, className = '', glow = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      whileHover={glow ? { y: -2, transition: { duration: 0.18 } } : undefined}
      className={`glass-card p-5 ${glow ? 'shadow-lightGlow dark:shadow-glow hover:border-sky-500/35 dark:hover:border-cyan-400/30' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default Card;
