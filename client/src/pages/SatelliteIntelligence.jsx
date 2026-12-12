import React, { useEffect, useState } from 'react';
import {
  Satellite,
  UploadCloud,
  Activity,
  Droplets,
  Flame,
  ShieldAlert,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import BeforeAfterSlider from '../components/satellite/BeforeAfterSlider';

const SatelliteIntelligence = () => {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [region, setRegion] = useState('Mithi River Floodplain Sector');
  const [analysisType, setAnalysisType] = useState('Flood');
  const [sensor, setSensor] = useState('SAR');
  const [lat, setLat] = useState(19.072);
  const [lng, setLng] = useState(72.882);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadRecords = async () => {
    try {
      const { data } = await api.get('/satellite');
      const list = data.data || [];
      setRecords(list);
      if (list.length && !selected) {
        setSelected(list[0]);
      } else if (list.length && selected) {
        const refreshed = list.find((r) => r._id === selected._id) || list[0];
        setSelected(refreshed);
      }
    } catch {
      toast.error('Failed to load satellite telemetry');
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('region', region);
      fd.append('lat', String(lat));
      fd.append('lng', String(lng));
      fd.append('analysisType', analysisType);
      fd.append('sensor', sensor);
      fd.append(
        'satelliteId',
        sensor === 'SAR' ? 'SENTINEL-1A-SAR' : sensor === 'Landsat-9' ? 'LANDSAT-9-OLI' : 'SENTINEL-2A'
      );
      if (file) fd.append('image', file);

      const { data } = await api.post('/satellite/analyze', fd);
      toast.success('EO multi-spectral analysis complete');
      setFile(null);
      setSelected(data.data);
      loadRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign in with Operator clearance to trigger EO scan');
    } finally {
      setSubmitting(false);
    }
  };

  const active = selected || records[0];
  const infra = active?.analysis?.infrastructureIntegrity || {
    bridgeScore: 76,
    roadScore: 64,
    damScore: 88,
    status: 'Degraded',
  };
  const meta = active?.sensorMetadata || {
    satelliteId: 'SENTINEL-2A',
    sensor: 'Sentinel-2',
    cloudCoverPct: 6.4,
    resolutionM: 10,
    capturedAt: active?.createdAt,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="cyan" pulse>
            EARTH OBSERVATION • MULTI-SPECTRAL AI
          </Badge>
          <h1 className="mt-1 text-2xl font-extrabold text-white flex items-center gap-2">
            <Satellite className="h-6 w-6 text-[#00E5FF]" />
            AI Satellite Intelligence & Change Detection
          </h1>
          <p className="text-xs text-slate-400">
            NDWI flood boundary delineation, dNBR wildfire severity mapping, Before/After slider & infrastructure integrity matrix
          </p>
        </div>
      </div>

      {/* Active EO Inspection Workbench */}
      {active && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card glow className="xl:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">{active.region}</h2>
                <p className="text-[11px] font-mono text-slate-400">
                  MODE: {active.analysisType || 'Multi-Spectral'} • LAT {active.coordinates?.lat} / LNG {active.coordinates?.lng}
                </p>
              </div>
              <Badge tone={active.analysis?.severity === 'Critical' ? 'critical' : 'high'}>
                {active.analysis?.severity} SEVERITY
              </Badge>
            </div>

            <BeforeAfterSlider
              beforeUrl={
                active.beforeImageUrl ||
                'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=900&q=80'
              }
              afterUrl={active.afterImageUrl || active.imageUrl}
              bboxes={active.analysis?.bboxes || []}
            />

            {/* Sensor Metadata HUD */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 rounded-xl border border-[#00E5FF]/20 bg-slate-100/90 dark:bg-[#070D19]/70 p-3 font-mono text-[11px]">
              <div>
                <p className="text-slate-400 text-[10px]">SATELLITE ID</p>
                <p className="text-[#00E5FF] font-bold">{meta.satelliteId}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px]">SENSOR</p>
                <p className="text-white font-bold">{meta.sensor}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px]">CLOUD COVER</p>
                <p className="text-emerald-400 font-bold">{meta.cloudCoverPct}%</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px]">RESOLUTION</p>
                <p className="text-white font-bold">{meta.resolutionM}m / px</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px]">AI CONFIDENCE</p>
                <p className="text-[#00E5FF] font-bold">{active.analysis?.confidence}%</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{active.analysis?.summary}</p>
          </Card>

          {/* Damage Classification Matrix & Infrastructure Integrity */}
          <div className="space-y-4">
            <Card glow className="space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#00E5FF]" />
                Damage Classification Matrix
              </h3>
              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>FLOOD (NDWI)</span>
                    <Droplets className="h-3.5 w-3.5 text-[#00E5FF]" />
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-[#00E5FF]">
                    {active.analysis?.floodPercent}%
                  </p>
                  <p className="text-[10px] text-slate-400">NDWI Index: {active.analysis?.ndwi ?? 0.62}</p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>BURN (dNBR)</span>
                    <Flame className="h-3.5 w-3.5 text-[#FF9500]" />
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-[#FF9500]">
                    {active.analysis?.dnbr ?? 0.18}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {(active.analysis?.dnbr ?? 0) > 0.45 ? 'High Burn Severity' : 'Low Thermal Anomaly'}
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <p className="text-[10px] text-slate-400">STRUCTURAL DAMAGE</p>
                  <p className="mt-1 text-xl font-extrabold text-[#FF3B30]">
                    {active.analysis?.damagePercent}%
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <p className="text-[10px] text-slate-400">AFFECTED AREA</p>
                  <p className="mt-1 text-xl font-extrabold text-white">
                    {active.analysis?.affectedAreaHa || Math.round((active.analysis?.affectedAreaKm2 || 4) * 100)} ha
                  </p>
                </div>
              </div>
            </Card>

            <Card glow className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-[#FF9500]" />
                  Infrastructure Integrity
                </h3>
                <Badge tone={infra.status === 'Intact' ? 'safe' : 'warning'}>{infra.status}</Badge>
              </div>
              {[
                { label: 'Bridge Structural Score', score: infra.bridgeScore },
                { label: 'Arterial Road Passability', score: infra.roadScore },
                { label: 'Dam / Embankment Stability', score: infra.damScore },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-mono font-bold text-white">{item.score}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.score >= 75 ? 'bg-[#10B981]' : item.score >= 50 ? 'bg-[#FF9500]' : 'bg-[#FF3B30]'
                      }`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {/* Scene Library + Operator Trigger */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card glow className="lg:col-span-2 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#00E5FF]" /> Captured Satellite AOI Archive
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {records.map((rec) => (
              <button
                key={rec._id}
                type="button"
                onClick={() => setSelected(rec)}
                className={`text-left rounded-xl border p-3 transition ${
                  active?._id === rec._id
                    ? 'border-[#00E5FF] bg-[#00E5FF]/10'
                    : 'border-white/10 bg-white/5 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-white truncate">{rec.region}</span>
                  <Badge tone={rec.analysis?.severity === 'Critical' ? 'critical' : 'high'}>
                    {rec.analysisType || 'EO'}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] font-mono text-slate-400">
                  {rec.sensorMetadata?.satelliteId || 'SENTINEL-2A'} • Flood {rec.analysis?.floodPercent}% • Damage {rec.analysis?.damagePercent}%
                </p>
              </button>
            ))}
          </div>
        </Card>

        <Card glow>
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-[#00E5FF]" /> Run New Satellite Scan
          </h3>
          <form onSubmit={handleAnalyze} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Target Sector / AOI</label>
              <input
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Hazard Mode</label>
                <select
                  value={analysisType}
                  onChange={(e) => setAnalysisType(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0F1A2E] px-2.5 py-2 text-white"
                >
                  <option value="Flood">Flood (NDWI)</option>
                  <option value="Wildfire">Wildfire (dNBR)</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Multi-Spectral">Multi-Spectral</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Sensor Feed</label>
                <select
                  value={sensor}
                  onChange={(e) => setSensor(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0F1A2E] px-2.5 py-2 text-white"
                >
                  <option value="SAR">SAR (Sentinel-1)</option>
                  <option value="Sentinel-2">Sentinel-2 Optical</option>
                  <option value="Landsat-9">Landsat-9 Thermal</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                placeholder="Lat"
              />
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                placeholder="Lng"
              />
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-[11px] text-slate-300"
            />
            <Button type="submit" disabled={submitting || !isAdmin} className="w-full">
              {submitting
                ? 'Processing EO Bands...'
                : isAdmin
                  ? 'Execute Multi-Spectral Scan'
                  : 'Operator Sign-In Required'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default SatelliteIntelligence;
