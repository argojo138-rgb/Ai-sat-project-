import React from 'react';
import { ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';

const Gauge = ({ value = 50, label = 'Risk Index', size = 180 }) => {
  const color =
    value >= 75 ? '#EF4444' : value >= 55 ? '#F59E0B' : value >= 35 ? '#22D3EE' : '#22C55E';

  const data = [{ name: label, value, fill: color }];

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="58%"
          innerRadius="68%"
          outerRadius="96%"
          barSize={14}
          data={data}
          startAngle={210}
          endAngle={-30}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar background={{ fill: 'rgba(255,255,255,0.08)' }} dataKey="value" cornerRadius={10} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-4">
        <span className="font-mono text-3xl font-bold" style={{ color }}>
          {value}
        </span>
        <span className="text-[11px] uppercase tracking-wider text-slate-400">{label}</span>
      </div>
    </div>
  );
};

export default Gauge;
