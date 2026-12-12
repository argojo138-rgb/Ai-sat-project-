import React, { useEffect, useState } from 'react';
import { Bed, Activity, Phone, Wind } from 'lucide-react';
import { fetchHospitals } from '../services/hospitalService';
import { useSocket } from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';

const Hospitals = ({ searchQuery = '' }) => {
  const { liveHospitals } = useSocket();
  const [hospitals, setHospitals] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHospitals({ status: statusFilter || undefined })
      .then(setHospitals)
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const mergedHospitals = React.useMemo(() => {
    const map = new Map(hospitals.map((h) => [h._id, h]));
    liveHospitals.forEach((lh) => {
      if (map.has(lh._id)) map.set(lh._id, { ...map.get(lh._id), ...lh });
    });
    return Array.from(map.values());
  }, [hospitals, liveHospitals]);

  const list = mergedHospitals.filter(
    (h) =>
      !searchQuery ||
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Hospitals & Trauma Surge Capacity</h1>
          <p className="text-xs text-slate-400">Live bed availability, ICU units, ventilators, and oxygen reserves</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-xs text-white"
        >
          <option value="">All Statuses</option>
          <option>Open</option>
          <option>Emergency Only</option>
          <option>Full</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((h) => (
            <Card key={h._id} glow className="space-y-3">
              <div className="flex items-start gap-4">
                <img
                  src={h.photo}
                  alt={h.name}
                  className="h-20 w-24 rounded-xl object-cover border border-white/10"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white">{h.name}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge tone="cyan">{h.traumaLevel || 'Level I'}</Badge>
                      <Badge
                        tone={h.status === 'Open' ? 'safe' : h.status === 'Full' ? 'critical' : 'warning'}
                      >
                        {h.erStatus || h.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{h.address}</p>
                  <p className="text-xs text-cyan-300 mt-1 flex items-center gap-1 font-mono">
                    <Phone className="h-3 w-3" /> {h.contact}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white/5 p-2">
                  <Bed className="h-3.5 w-3.5 mx-auto text-emerald-400 mb-1" />
                  <p className="font-mono font-bold text-white">{h.beds?.available}</p>
                  <p className="text-[10px] text-slate-400">Avail Beds</p>
                </div>
                <div className="rounded-xl bg-white/5 p-2">
                  <Activity className="h-3.5 w-3.5 mx-auto text-cyan-400 mb-1" />
                  <p className="font-mono font-bold text-white">{h.beds?.icu}</p>
                  <p className="text-[10px] text-slate-400">ICU Beds</p>
                </div>
                <div className="rounded-xl bg-white/5 p-2">
                  <Wind className="h-3.5 w-3.5 mx-auto text-blue-400 mb-1" />
                  <p className="font-mono font-bold text-white">{h.beds?.ventilators}</p>
                  <p className="text-[10px] text-slate-400">Ventilators</p>
                </div>
                <div className="rounded-xl bg-white/5 p-2">
                  <p className="font-mono font-bold text-amber-300 mt-1">{h.oxygen}</p>
                  <p className="text-[10px] text-slate-400">O₂ Units</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(h.specialties || []).map((sp) => (
                  <span key={sp} className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                    {sp}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Hospitals;
