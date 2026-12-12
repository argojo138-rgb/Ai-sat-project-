import React from 'react';

const Skeleton = ({ className = 'h-24 w-full' }) => {
  return <div className={`animate-pulse rounded-2xl bg-white/10 ${className}`} />;
};

export default Skeleton;
