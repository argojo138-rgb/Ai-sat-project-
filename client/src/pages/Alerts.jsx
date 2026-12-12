import React, { useState } from 'react';
import { Bell, Clock, MapPin } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

const Alerts = () => {
  const { liveAlerts } = useSocket();
  const [severityFilter, setSeverityFilter] = useState('');

  const filtered = liveAlerts.filter(
    (a) => !severityFilter || a.severity === severityFilter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Bell className="h-5 w-5 text-red-400" /> Real-Time Emergency Alerts
          </h1>
          <p className="text-xs text-slate-400">
            Live broadcasts from government command centers and automated weather triggers
          </p>
        </div>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-xs text-white"
        >
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((alert) => (
          <Card key={alert._id || alert.title} glow className="space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                  {alert.type?.replace('_', ' ')}
                </span>
                <h3 className="font-bold text-white mt-0.5">{alert.title}</h3>
              </div>
              <Badge tone={alert.severity} pulse={alert.severity === 'critical'}>
                {alert.severity}
              </Badge>
            </div>
            <p className="text-sm text-slate-300">{alert.message}</p>
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-cyan-300">
                <MapPin className="h-3.5 w-3.5" /> {alert.zoneName || 'All Sectors'}
              </span>
              <span className="flex items-center gap-1 font-mono">
                <Clock className="h-3.5 w-3.5" />
                {alert.createdAt ? new Date(alert.createdAt).toLocaleString() : 'Live'}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Alerts;
