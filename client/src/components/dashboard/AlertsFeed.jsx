import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

const AlertsFeed = ({ alerts = [], limit = 6 }) => {
  return (
    <Card glow>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <h3 className="text-sm font-semibold text-white">Live Emergency Broadcasts</h3>
        </div>
        <Badge tone="danger" pulse>
          {alerts.length} Active
        </Badge>
      </div>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No active alerts in your sector.</p>
        ) : (
          alerts.slice(0, limit).map((alert) => (
            <div
              key={alert._id || alert.title}
              className="rounded-xl border border-white/10 bg-white/5 p-3 hover:border-cyan-400/25 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">{alert.title}</h4>
                <Badge tone={alert.severity}>{alert.severity}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-300">{alert.message}</p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono text-cyan-300">{alert.zoneName || 'All Sectors'}</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {alert.createdAt ? new Date(alert.createdAt).toLocaleTimeString() : 'Just now'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default AlertsFeed;
