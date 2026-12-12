import React, { useEffect, useState } from 'react';
import { Droplets } from 'lucide-react';
import { fetchHospitals } from '../services/hospitalService';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const BloodBank = () => {
  const [hospitals, setHospitals] = useState([]);
  const [groupFilter, setGroupFilter] = useState('');

  useEffect(() => {
    fetchHospitals().then(setHospitals);
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Droplets className="h-5 w-5 text-red-400" /> Emergency Blood Bank Portal
          </h1>
          <p className="text-xs text-slate-400">Live blood unit inventory across connected trauma hospitals</p>
        </div>
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-xs text-white"
        >
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hospitals.map((h) => (
          <Card key={h._id} glow className="space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-white">{h.name}</h3>
                <p className="text-xs text-slate-400">{h.contact}</p>
              </div>
              <Badge
                tone={
                  h.bloodBank?.status === 'Adequate'
                    ? 'safe'
                    : h.bloodBank?.status === 'Low'
                      ? 'warning'
                      : 'critical'
                }
              >
                {h.bloodBank?.status || 'Adequate'}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {BLOOD_GROUPS.filter((g) => !groupFilter || g === groupFilter).map((g) => {
                const count = h.bloodBank?.units?.[g] ?? 0;
                return (
                  <div key={g} className="rounded-xl bg-white/5 p-2">
                    <p className="font-bold text-red-400">{g}</p>
                    <p className="font-mono text-white">{count} u</p>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BloodBank;
