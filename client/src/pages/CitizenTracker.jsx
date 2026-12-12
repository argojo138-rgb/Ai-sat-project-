import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet';
import QRCode from 'qrcode';
import {
  Radio,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Hospital,
  Printer,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useSocket } from '../hooks/useSocket';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const CitizenTracker = () => {
  const { trackingCode: paramCode } = useParams();
  const navigate = useNavigate();
  const { liveAmbulances, liveIncidents } = useSocket();

  const [inputCode, setInputCode] = useState(paramCode || 'R360-SOS101');
  const [incident, setIncident] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCode = async (codeToFetch) => {
    const clean = (codeToFetch || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/incidents/track/${clean}`);
      setIncident(data.data);
    } catch {
      setIncident(null);
      toast.error(`Tracking code ${clean} not found`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const code = paramCode || 'R360-SOS101';
    setInputCode(code);
    loadCode(code);
  }, [paramCode]);

  // Sync live Socket.IO status updates if this incident updates
  useEffect(() => {
    if (!incident?._id) return;
    const updated = liveIncidents.find((i) => i._id === incident._id);
    if (updated) {
      setIncident((prev) => ({ ...prev, ...updated }));
    }
  }, [liveIncidents, incident?._id]);

  useEffect(() => {
    if (!incident?.trackingCode) return;
    QRCode.toDataURL(
      JSON.stringify({
        code: incident.trackingCode,
        token: incident.qrToken,
        url: `${window.location.origin}/track/${incident.trackingCode}`,
      }),
      { width: 180, margin: 1 }
    )
      .then(setQrUrl)
      .catch(() => {});
  }, [incident?.trackingCode, incident?.qrToken]);

  const liveVehicle = incident?.assignedAmbulance
    ? liveAmbulances.find((a) => a._id === incident.assignedAmbulance._id) || incident.assignedAmbulance
    : null;

  const handleLookup = (e) => {
    e.preventDefault();
    if (inputCode.trim()) {
      navigate(`/track/${inputCode.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <Badge tone="cyan" pulse>
            PUBLIC CITIZEN STATUS TRACKER
          </Badge>
          <h1 className="mt-1 text-2xl font-extrabold text-white flex items-center gap-2">
            <Radio className="h-6 w-6 text-[#00E5FF]" />
            Live Rescue & Incident Tracker
          </h1>
          <p className="text-xs text-slate-400">
            Track real-time responder GPS, dispatch status timeline, and hospital destination using your RESCUE360 Pass Code
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex items-center gap-2">
          <input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="R360-XXXXXX"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-mono text-white uppercase"
          />
          <Button type="submit" size="sm" disabled={loading}>
            <Search className="h-3.5 w-3.5" /> Track
          </Button>
        </form>
      </div>

      {/* Quick Demo Codes */}
      <div className="flex flex-wrap items-center gap-2 text-xs no-print">
        <span className="text-slate-400 font-mono text-[11px]">Demo Passes:</span>
        {['R360-SOS101', 'R360-ACC204', 'R360-MED309'].map((demo) => (
          <button
            key={demo}
            onClick={() => navigate(`/track/${demo}`)}
            className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-2.5 py-1 font-mono text-[11px] text-[#00E5FF] hover:bg-[#00E5FF]/20"
          >
            {demo}
          </button>
        ))}
      </div>

      {incident && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card glow className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono text-slate-400">INCIDENT PASS</p>
                <h2 className="text-xl font-mono font-extrabold text-[#00E5FF]">
                  {incident.trackingCode}
                </h2>
              </div>
              <Badge tone={incident.status === 'Resolved' ? 'safe' : 'critical'} pulse={incident.status !== 'Resolved'}>
                {incident.status}
              </Badge>
            </div>

            {qrUrl && (
              <div className="flex items-center gap-4 rounded-xl bg-slate-50 dark:bg-[#070D19] border border-white/10 p-3">
                <img src={qrUrl} alt="Pass QR" className="h-24 w-24 rounded-lg bg-white p-1" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-white">{incident.category} Emergency</p>
                  <p className="text-slate-400">{incident.location?.address}</p>
                  <p className="font-mono text-[10px] text-emerald-400">TOKEN: {incident.qrToken}</p>
                  <button
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1 text-[#00E5FF] hover:underline pt-1"
                  >
                    <Printer className="h-3 w-3" /> Print Status Pass
                  </button>
                </div>
              </div>
            )}

            {/* Assigned Unit & Hospital */}
            <div className="space-y-2 text-xs">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <p className="text-[10px] font-mono text-[#00E5FF] flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" /> FIELD RESPONDER UNIT
                </p>
                {liveVehicle ? (
                  <div className="mt-1">
                    <p className="font-bold text-white">
                      {liveVehicle.name} ({liveVehicle.regNo})
                    </p>
                    <p className="text-slate-400">
                      Agency: {liveVehicle.agency || 'Medical'} • Status: {liveVehicle.status}
                    </p>
                    <p className="font-mono text-[10px] text-emerald-400 mt-0.5">
                      LIVE GPS: {liveVehicle.location?.lat?.toFixed(4)}, {liveVehicle.location?.lng?.toFixed(4)}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-400 mt-1">Awaiting unit assignment...</p>
                )}
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                  <Hospital className="h-3.5 w-3.5" /> RECEIVING HOSPITAL
                </p>
                {incident.assignedHospital ? (
                  <div className="mt-1">
                    <p className="font-bold text-white">{incident.assignedHospital.name}</p>
                    <p className="text-slate-400">
                      {incident.assignedHospital.traumaLevel || 'Level I'} • ER {incident.assignedHospital.erStatus || 'Ready'}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-400 mt-1">Triage hospital standby</p>
                )}
              </div>
            </div>

            {/* Status Timeline */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-[11px] font-mono uppercase text-slate-400">Live Event Timeline</p>
              <div className="space-y-2">
                {(incident.timeline || []).map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="h-4 w-4 text-[#00E5FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">{step.status}</p>
                      <p className="text-slate-400 text-[11px]">{step.note}</p>
                      <p className="font-mono text-[10px] text-slate-500 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        {new Date(step.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Live Responder & Incident Map */}
          <Card glow className="lg:col-span-2 p-3">
            <div className="flex items-center justify-between px-2 pb-2 text-xs font-mono">
              <span className="text-[#00E5FF]">LIVE RESPONDER TELEMETRY MAP</span>
              <span className="text-slate-400">Auto-syncing via Socket.IO</span>
            </div>
            <div className="h-[460px] w-full overflow-hidden rounded-xl border border-white/10">
              <MapContainer
                center={[incident.location?.lat || 19.076, incident.location?.lng || 72.8777]}
                zoom={13}
                className="h-full w-full"
              >
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {incident.location?.lat && (
                  <CircleMarker
                    center={[incident.location.lat, incident.location.lng]}
                    radius={11}
                    pathOptions={{ color: '#FF3B30', fillColor: '#FF3B30', fillOpacity: 0.7 }}
                  >
                    <Tooltip permanent direction="top">
                      Incident {incident.trackingCode}
                    </Tooltip>
                  </CircleMarker>
                )}
                {liveVehicle?.location?.lat && (
                  <CircleMarker
                    center={[liveVehicle.location.lat, liveVehicle.location.lng]}
                    radius={10}
                    pathOptions={{ color: '#00E5FF', fillColor: '#00E5FF', fillOpacity: 0.85 }}
                  >
                    <Tooltip permanent direction="bottom">
                      {liveVehicle.name} ({liveVehicle.status})
                    </Tooltip>
                  </CircleMarker>
                )}
                {incident.assignedHospital?.location?.lat && (
                  <CircleMarker
                    center={[
                      incident.assignedHospital.location.lat,
                      incident.assignedHospital.location.lng,
                    ]}
                    radius={9}
                    pathOptions={{ color: '#10B981', fillColor: '#10B981', fillOpacity: 0.75 }}
                  >
                    <Tooltip>{incident.assignedHospital.name}</Tooltip>
                  </CircleMarker>
                )}
              </MapContainer>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CitizenTracker;
