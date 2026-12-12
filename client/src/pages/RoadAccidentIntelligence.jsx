import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Circle, Tooltip } from 'react-leaflet';
import {
  CarFront,
  Video,
  AlertOctagon,
  Flame,
  Crosshair,
  ScanEye,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useGeolocation } from '../hooks/useGeolocation';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const CAMERA_FEEDS = [
  {
    id: 'CAM-WEH-04',
    label: 'CAM-WEH-04 • Bandra Flyover',
    img: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=900&q=80',
  },
  {
    id: 'CAM-EEH-11',
    label: 'CAM-EEH-11 • Sion Junction',
    img: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=900&q=80',
  },
  {
    id: 'CAM-SCLR-02',
    label: 'CAM-SCLR-02 • Kurla Elevated',
    img: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=900&q=80',
  },
];

const RoadAccidentIntelligence = () => {
  const navigate = useNavigate();
  const { coords, setCoords, locate, locating } = useGeolocation();

  const [selectedCam, setSelectedCam] = useState(CAMERA_FEEDS[0]);
  const [cvResult, setCvResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [hotspots, setHotspots] = useState([]);
  const [accidents, setAccidents] = useState([]);

  // Rapid Accident Report Form
  const [address, setAddress] = useState('Western Express Hwy • Bandra Flyover');
  const [collisionSeverity, setCollisionSeverity] = useState(8);
  const [vehiclesText, setVehiclesText] = useState('Sedan, Cargo Van');
  const [injuries, setInjuries] = useState(2);
  const [entrapment, setEntrapment] = useState(true);
  const [fuelLeak, setFuelLeak] = useState(false);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const runDetection = async (cam = selectedCam) => {
    setScanning(true);
    try {
      const { data } = await api.post('/accidents/detect', {
        cameraId: cam.id,
        frameLabel: `frame-${Date.now()}`,
      });
      setCvResult(data.data);
      setCoords({ lat: data.data.lat, lng: data.data.lng });
      setAddress(data.data.cameraName);
      setCollisionSeverity(Math.round(data.data.severityScore));
      setVehiclesText((data.data.vehiclesInvolved || []).join(', '));
      setEntrapment(Boolean(data.data.entrapmentRisk));
      setFuelLeak(Boolean(data.data.fuelLeakAlert));
    } catch {
      toast.error('CV stream inference failed');
    } finally {
      setScanning(false);
    }
  };

  const loadData = async () => {
    try {
      const [accRes, hotRes] = await Promise.all([
        api.get('/accidents'),
        api.get('/accidents/hotspots'),
      ]);
      setAccidents(accRes.data.data || []);
      setHotspots(hotRes.data.data || []);
    } catch {
      // Ignore if unauthenticated for private list
    }
  };

  useEffect(() => {
    runDetection(CAMERA_FEEDS[0]);
    loadData();
  }, []);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const vehiclesInvolved = vehiclesText
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

      const { data } = await api.post('/incidents', {
        type: 'accident',
        category: 'Accident',
        severity: collisionSeverity >= 8 ? 'critical' : 'high',
        location: { lat: Number(coords.lat), lng: Number(coords.lng), address },
        injuries: Number(injuries),
        vehiclesInvolved,
        collisionSeverity: Number(collisionSeverity),
        entrapment,
        fuelLeak,
        description:
          description ||
          `Road Accident Report (${vehiclesInvolved.join(' + ')}) • Severity ${collisionSeverity}/10`,
      });
      toast.success(`Accident dispatched! Tracking Pass: ${data.data.trackingCode}`);
      loadData();
      navigate(`/track/${data.data.trackingCode}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit accident report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="critical" pulse>
            YOLOv8 TRAFFIC CV • SPATIO-TEMPORAL HOTSPOTS
          </Badge>
          <h1 className="mt-1 text-2xl font-extrabold text-white flex items-center gap-2">
            <CarFront className="h-6 w-6 text-[#FF3B30]" />
            AI Road Accident Intelligence & CV Detection
          </h1>
          <p className="text-xs text-slate-400">
            Real-time CCTV collision bounding boxes, entrapment/fuel-leak triage, and DBSCAN/K-Means accident hotspot clusters
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* YOLOv8 CCTV Stream Processor Simulator */}
        <Card glow className="xl:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-[#00E5FF]" />
              <span className="text-sm font-bold text-white">Live CCTV CV Inference Stream</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAMERA_FEEDS.map((cam) => (
                <button
                  key={cam.id}
                  onClick={() => {
                    setSelectedCam(cam);
                    runDetection(cam);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-mono border transition ${
                    selectedCam.id === cam.id
                      ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#00E5FF]'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {cam.id}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-72 sm:h-80 w-full overflow-hidden rounded-xl border border-[#00E5FF]/30 bg-black">
            <img
              src={selectedCam.img}
              alt={selectedCam.label}
              className="h-full w-full object-cover opacity-85"
            />

            {/* HUD Top Overlay */}
            <div className="absolute left-3 top-3 right-3 flex items-center justify-between font-mono text-[10px]">
              <span className="keep-white rounded bg-black/80 px-2 py-1 text-sky-200 border border-[#00E5FF]/40">
                ● REC {selectedCam.label}
              </span>
              <span className="keep-white rounded bg-black/80 px-2 py-1 text-emerald-300 border border-emerald-400/30">
                {cvResult?.model || 'YOLOv8x-Rescue360'} • {cvResult?.inferenceMs || 19}ms
              </span>
            </div>

            {/* YOLOv8 Bounding Boxes */}
            {(cvResult?.detections || []).map((box, i) => (
              <div
                key={i}
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.w}%`,
                  height: `${box.h}%`,
                  borderColor: box.color || '#FF3B30',
                }}
                className="absolute border-2 bg-red-500/10 transition-all duration-300"
              >
                <span
                  style={{ backgroundColor: box.color || '#FF3B30' }}
                  className="keep-white inline-block px-1.5 py-0.5 font-mono text-[9px] font-bold text-white"
                >
                  {box.label} {Math.round(box.confidence * 100)}%
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {cvResult?.entrapmentRisk && (
                <Badge tone="critical">ENTRAPMENT DETECTED</Badge>
              )}
              {cvResult?.fuelLeakAlert && (
                <Badge tone="warning">
                  <Flame className="h-3 w-3 inline mr-1" /> FUEL LEAK RISK
                </Badge>
              )}
              <Badge tone="cyan">Severity {cvResult?.severityScore || 8.2}/10</Badge>
            </div>
            <Button size="sm" onClick={() => runDetection(selectedCam)} disabled={scanning}>
              <ScanEye className="h-4 w-4" />
              {scanning ? 'Running YOLOv8...' : 'Re-Run CV Detection'}
            </Button>
          </div>
        </Card>

        {/* Rapid Accident Report Form */}
        <Card glow>
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-[#FF3B30]" />
            Rapid Accident Dispatch Form
          </h3>
          <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">GPS Coordinates</span>
              <Button type="button" size="sm" variant="secondary" onClick={locate} disabled={locating}>
                <Crosshair className="h-3.5 w-3.5" /> Auto GPS
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.0001"
                value={coords.lat}
                onChange={(e) => setCoords({ ...coords, lat: Number(e.target.value) })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
              />
              <input
                type="number"
                step="0.0001"
                value={coords.lng}
                onChange={(e) => setCoords({ ...coords, lng: Number(e.target.value) })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Highway / Location</label>
              <input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Severity ({collisionSeverity}/10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={collisionSeverity}
                  onChange={(e) => setCollisionSeverity(Number(e.target.value))}
                  className="w-full accent-[#FF3B30]"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Casualties / Injured</label>
                <input
                  type="number"
                  min="1"
                  value={injuries}
                  onChange={(e) => setInjuries(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Vehicles Involved</label>
              <input
                value={vehiclesText}
                onChange={(e) => setVehiclesText(e.target.value)}
                placeholder="Sedan, Cargo Van, Motorcycle"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={entrapment}
                  onChange={(e) => setEntrapment(e.target.checked)}
                  className="accent-[#FF3B30]"
                />
                Victim Entrapment
              </label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fuelLeak}
                  onChange={(e) => setFuelLeak(e.target.checked)}
                  className="accent-[#FF9500]"
                />
                Fuel Leak / Fire
              </label>
            </div>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Lane blockage, rescue equipment required..."
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
            />
            <Button type="submit" variant="danger" disabled={submitting} className="w-full">
              <Send className="h-4 w-4" />
              {submitting ? 'Dispatching Fleet...' : 'Dispatch Rescue & Generate QR Pass'}
            </Button>
          </form>
        </Card>
      </div>

      {/* Spatio-Temporal Accident Hotspot Cluster Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card glow className="lg:col-span-2 p-3">
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="text-xs font-mono uppercase text-[#FF9500]">
              DBSCAN & K-Means Accident Hotspot Clusters
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {hotspots.length} Active High-Risk Corridors
            </span>
          </div>
          <div className="h-72 w-full overflow-hidden rounded-xl border border-white/10">
            <MapContainer center={[19.076, 72.8777]} zoom={11} className="h-full w-full">
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {hotspots.map((h) => (
                <Circle
                  key={h.clusterId}
                  center={[h.center.lat, h.center.lng]}
                  radius={h.radiusMeters}
                  pathOptions={{
                    color: h.riskIndex >= 85 ? '#FF3B30' : '#FF9500',
                    fillColor: h.riskIndex >= 85 ? '#FF3B30' : '#FF9500',
                    fillOpacity: 0.3,
                    weight: 2,
                  }}
                >
                  <Tooltip>
                    <div className="text-xs">
                      <p className="font-bold">{h.corridorName}</p>
                      <p>Cluster: {h.clusterId} ({h.algorithm})</p>
                      <p>Accidents: {h.accidentCount} • Risk: {h.riskIndex}/100</p>
                      <p>Peak: {h.peakWindow}</p>
                    </div>
                  </Tooltip>
                </Circle>
              ))}
            </MapContainer>
          </div>
        </Card>

        <Card glow className="space-y-3">
          <h3 className="text-sm font-bold text-white">Spatio-Temporal Cluster Summary</h3>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {hotspots.map((h) => (
              <div
                key={h.clusterId}
                className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#00E5FF]">
                    {h.clusterId} • {h.algorithm}
                  </span>
                  <Badge tone={h.riskIndex >= 85 ? 'critical' : 'high'}>
                    Risk {h.riskIndex}
                  </Badge>
                </div>
                <p className="font-bold text-white">{h.corridorName}</p>
                <p className="text-[11px] text-slate-400">
                  {h.accidentCount} crashes • Peak {h.peakWindow}
                </p>
                <p className="text-[10px] text-slate-400">
                  Causes: {(h.primaryCauses || []).join(', ')}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RoadAccidentIntelligence;
