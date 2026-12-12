import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';
import Badge from '../ui/Badge';

const NotificationBell = () => {
  const { liveAlerts, unreadCount, markAllRead } = useSocket();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen((v) => !v);
          markAllRead();
        }}
        className="relative rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 p-2 text-slate-700 dark:text-slate-300 hover:bg-cyan-50 dark:hover:bg-white/10 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4 text-[#0099FF] dark:text-[#00E5FF]" />
        {unreadCount > 0 && (
          <span className="keep-white absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF3B30] px-1 font-mono text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="glass-card absolute right-0 mt-2 w-80 p-3 shadow-2xl z-50">
          <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Live Alerts Feed
            </span>
            <Link
              to="/alerts"
              onClick={() => setOpen(false)}
              className="text-xs text-cyan-400 hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {liveAlerts.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">No active alerts.</p>
            ) : (
              liveAlerts.slice(0, 5).map((a) => (
                <div key={a._id || a.title} className="rounded-xl bg-white/5 p-2.5 text-xs">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-semibold text-white truncate">{a.title}</span>
                    <Badge tone={a.severity}>{a.severity}</Badge>
                  </div>
                  <p className="text-slate-400 line-clamp-2">{a.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
