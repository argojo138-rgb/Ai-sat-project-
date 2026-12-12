import React, { useEffect, useState } from 'react';
import { Ambulance as AmbIcon, Fuel, MapPin, Shield } from 'lucide-react';
import { fetchAmbulances } from '../services/ambulanceService';
import { useSocket } from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';

const Ambulances = ({ searchQuery = '' }) => {
  const { liveAmbulances } = useSocket();
  const [ambulances, setAmbulances] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [agencyFilter, setAgencyFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAmbulances({
      status: statusFilter || undefined,
      type: typeFilter || undefined,
      agency: agencyFilter || undefined,
    })
      .then(setAmbulances)
      .finally(() => setLoading(false));
  }, [statusFilter, typeFilter, agencyFilter]);

  const list = (
    liveAmbulances.length && !statusFilter && !typeFilter && !agencyFilter
      ? liveAmbulances
      : ambulances
  ).filter(
    (a) =>
      !searchQuery ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.regNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.location?.area?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Multi-Agency Rescue Fleet Telemetry</h1>
          <p className="text-xs text-slate-400">
            Real-time Socket.IO GPS tracking across Medical, Fire & Rescue, Disaster Rescue, and Traffic Police units
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={agencyFilter}
            onChange={(e) => setAgencyFilter(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0F1A2E] px-3 py-2 text-xs text-white"
          >
            <option value="">All Agencies</option>
            <option>Medical</option>
            <option>Fire & Rescue</option>
            <option>Disaster Rescue</option>
            <option>Traffic Police</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0F1A2E] px-3 py-2 text-xs text-white"
          >
            <option value="">All Statuses</option>
            <option>Available</option>
            <option>Idle</option>
            <option>Dispatched</option>
            <option>On-Scene</option>
            <option>Transporting</option>
            <option>At Base</option>
            <option>On Mission</option>
            <option>Offline</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#0F1A2E] px-3 py-2 text-xs text-white"
          >
            <option value="">All Types</option>
            <option>Basic</option>
            <option>ALS</option>
            <option>ICU</option>
            <option>Mobile ICU</option>
            <option>Ambulance</option>
            <option>Fire</option>
            <option>Rescue</option>
            <option>Police</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((amb) => (
            <Card key={amb._id || amb.regNo} glow className="space-y-3">
              <div className="flex items-start gap-3">
                <img
                  src={amb.photo}
                  alt={amb.name}
                  className="h-16 w-20 rounded-xl object-cover border border-white/10"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white truncate">{amb.name}</h3>
                    <Badge
                      tone={
                        amb.status === 'Available'
                          ? 'safe'
                          : amb.status === 'On Mission'
                            ? 'cyan'
                            : 'neutral'
                      }
                      pulse={amb.status === 'On Mission'}
                    >
                      {amb.status}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-cyan-300">{amb.regNo}</p>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                    <Shield className="h-3 w-3" /> {amb.type} • Cap: {amb.capacity}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs rounded-xl bg-white/5 p-2.5">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="truncate">{amb.location?.area || 'Sector Grid'}</span>
                </div>
                <div className="flex items-center justify-end gap-1.5 font-mono text-slate-300">
                  <Fuel className="h-3.5 w-3.5 text-amber-400" />
                  <span>{amb.fuel}% Fuel</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Contact: {amb.contact}</span>
                <span className="font-mono">
                  {amb.location?.lat?.toFixed(3)}, {amb.location?.lng?.toFixed(3)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Ambulances;
