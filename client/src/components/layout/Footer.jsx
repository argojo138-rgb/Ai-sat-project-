import React from 'react';

const Footer = () => {
  return (
    <footer className="mt-10 border-t border-slate-200/80 dark:border-white/10 px-6 py-4 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
      <span>🛰️ RESCUE360 – AI Satellite Intelligence, Disaster Prediction & Road Accident Command</span>
      <span className="font-mono text-[11px] text-slate-500">
        Emergency Helpline: 112 | Socket.IO Event Bus Active
      </span>
    </footer>
  );
};

export default Footer;
