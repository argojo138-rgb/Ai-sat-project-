import React, { useEffect, useState } from 'react';
import { Sliders } from 'lucide-react';
import { fetchPredictions } from '../../services/aiService';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import AiDecisionCard from '../../components/dashboard/AiDecisionCard';

const ResourceAllocation = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchPredictions().then(setData);
  }, []);

  const columns = [
    { key: 'zoneName', label: 'Zone', render: (r) => <span className="font-semibold text-white">{r.zoneName}</span> },
    { key: 'riskScore', label: 'AI Risk', render: (r) => <span className="font-mono text-cyan-300">{r.riskScore}/100</span> },
    {
      key: 'amb',
      label: 'Ambulances (Supply / Demand)',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.ambulanceSupply} / {r.ambulanceDemand}{' '}
          <span className={r.ambulanceDelta < 0 ? 'text-red-400' : 'text-emerald-400'}>
            ({r.ambulanceDelta >= 0 ? `+${r.ambulanceDelta}` : r.ambulanceDelta})
          </span>
        </span>
      ),
    },
    {
      key: 'beds',
      label: 'Hospital Beds (Supply / Demand)',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.bedSupply} / {r.bedDemand}{' '}
          <span className={r.bedDelta < 0 ? 'text-red-400' : 'text-emerald-400'}>
            ({r.bedDelta >= 0 ? `+${r.bedDelta}` : r.bedDelta})
          </span>
        </span>
      ),
    },
    {
      key: 'suggestedAction',
      label: 'AI Action',
      render: (r) => (
        <Badge tone={r.suggestedAction === 'Balanced' ? 'safe' : 'warning'}>
          {r.suggestedAction}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Sliders className="h-5 w-5 text-cyan-400" /> AI Emergency Resource Allocation
        </h1>
        <p className="text-xs text-slate-400">
          Real-time supply vs. demand gap analysis and automated redistribution proposals
        </p>
      </div>

      <AiDecisionCard recommendations={data?.recommendations || []} />
      <Table columns={columns} data={data?.resourceAllocation || []} />
    </div>
  );
};

export default ResourceAllocation;
