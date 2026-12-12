import React from 'react';
import Card from '../ui/Card';
import Gauge from '../ui/Gauge';
import Badge from '../ui/Badge';

const RiskGauge = ({ score = 50, zoneName = 'Sector Overview', breakdown }) => {
  const tone =
    score >= 75 ? 'critical' : score >= 55 ? 'high' : score >= 35 ? 'warning' : 'safe';

  return (
    <Card glow>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-white">AI Disaster Risk Score</h3>
          <p className="text-xs text-slate-400">{zoneName}</p>
        </div>
        <Badge tone={tone} pulse={score >= 70}>
          {tone}
        </Badge>
      </div>
      <Gauge value={score} label="0-100 Risk" size={165} />
      {breakdown && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          {Object.entries(breakdown).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
              <span className="capitalize text-slate-400">{k.replace(/([A-Z])/g, ' $1')}</span>
              <span className="font-mono font-semibold text-cyan-300">{v}%</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default RiskGauge;
