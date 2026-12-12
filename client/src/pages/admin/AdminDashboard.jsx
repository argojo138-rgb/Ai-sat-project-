import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ambulance,
  Hospital,
  AlertTriangle,
  ShieldAlert,
  Activity,
  Satellite,
  Sliders,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { fetchOverviewStats, fetchPredictions } from '../../services/aiService';
import { useSocket } from '../../hooks/useSocket';
import KpiCard from '../../components/dashboard/KpiCard';
import AiDecisionCard from '../../components/dashboard/AiDecisionCard';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

const AdminDashboard = () => {
  const { liveIncidents } = useSocket();
  const [stats, setStats] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [incidents, setIncidents] = useState([]);

  const loadData = async () => {
    const [s, p, inc] = await Promise.all([
      fetchOverviewStats(),
      fetchPredictions(),
      api.get('/incidents'),
    ]);
    setStats(s);
    setPredictions(p);
    setIncidents(inc.data.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateIncidentStatus = async (id, status) => {
    await api.patch(`/incidents/${id}/status`, { status });
    toast.success(`Incident transitioned to ${status}`);
    loadData();
  };

  const mergedIncidents = React.useMemo(() => {
    const map = new Map(incidents.map((i) => [i._id, i]));
    liveIncidents.forEach((li) => map.set(li._id, { ...map.get(li._id), ...li }));
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [incidents, liveIncidents]);

  const kpis = stats?.kpis || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Government Emergency Command Center</h1>
          <p className="text-xs text-slate-400">
            Full operational authority over fleets, hospitals, hazard zones, satellite AI, and broadcasts
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/alerts">
            <Button variant="danger" size="sm">
              <AlertTriangle className="h-4 w-4" /> Broadcast Alert
            </Button>
          </Link>
          <Link to="/admin/satellite">
            <Button size="sm">
              <Satellite className="h-4 w-4" /> Analyze Satellite
            </Button>
          </Link>
          <Link to="/admin/resources">
            <Button variant="secondary" size="sm">
              <Sliders className="h-4 w-4" /> Resource AI
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard title="Total Ambulances" value={kpis.totalAmbulances ?? 0} subtitle={`${kpis.availableAmbulances ?? 0} Ready`} icon={Ambulance} tone="cyan" live />
        <KpiCard title="Hospitals" value={kpis.totalHospitals ?? 0} subtitle={`${kpis.availableBeds ?? 0} Beds Free`} icon={Hospital} tone="info" />
        <KpiCard title="Active Alerts" value={kpis.activeAlerts ?? 0} icon={AlertTriangle} tone="danger" live />
        <KpiCard title="High-Risk Zones" value={kpis.highRiskZones ?? 0} subtitle={`Avg Risk ${kpis.avgRiskScore ?? 0}/100`} icon={ShieldAlert} tone="warning" />
        <KpiCard title="Evacuations" value={(kpis.evacuationsInProgress ?? 0).toLocaleString()} subtitle={`${kpis.openIncidents ?? 0} Open Incidents`} icon={Activity} tone="safe" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card glow>
            <h3 className="text-sm font-semibold text-white mb-4">Active Emergency Incidents & Dispatch</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {mergedIncidents.length === 0 ? (
                <p className="text-sm text-slate-400">No logged incidents.</p>
              ) : (
                mergedIncidents.map((inc) => (
                  <div key={inc._id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {inc.trackingCode && (
                          <span className="font-mono text-[11px] font-bold text-[#00E5FF]">
                            {inc.trackingCode}
                          </span>
                        )}
                        <span className="font-bold text-white uppercase text-xs">{inc.category || inc.type}</span>
                        <Badge tone={inc.severity}>{inc.severity}</Badge>
                        <Badge tone={inc.status === 'Resolved' ? 'safe' : 'cyan'}>{inc.status}</Badge>
                        {inc.entrapment && <Badge tone="critical">ENTRAPMENT</Badge>}
                        {inc.fuelLeak && <Badge tone="warning">FUEL LEAK</Badge>}
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        {inc.location?.address || `${inc.location?.lat}, ${inc.location?.lng}`} • {inc.injuries} injured
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Unit: {inc.assignedAmbulance?.name || 'Pending'} → Hospital: {inc.assignedHospital?.name || 'Pending'}
                      </p>
                    </div>
                    <select
                      value={inc.status}
                      onChange={(e) => updateIncidentStatus(inc._id, e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#0F1A2E] px-2.5 py-1.5 text-xs text-white"
                    >
                      <option>Pending</option>
                      <option>Dispatched</option>
                      <option>En Route</option>
                      <option>On-Scene</option>
                      <option>Transporting</option>
                      <option>Resolved</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <AiDecisionCard recommendations={predictions?.recommendations || []} />
      </div>
    </div>
  );
};

export default AdminDashboard;
