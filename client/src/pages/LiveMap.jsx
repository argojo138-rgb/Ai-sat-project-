import React, { useEffect, useState } from 'react';
import { Layers, Navigation, Crosshair, Route } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import {
  fetchEvacuationRoute,
  fetchPopulationPoints,
  fetchRiskScore,
  fetchSafeLocations,
} from '../services/aiService';
import { useSocket } from '../hooks/useSocket';
import { useGeolocation } from '../hooks/useGeolocation';
import DisasterMap from '../components/map/DisasterMap';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import RiskGauge from '../components/dashboard/RiskGauge';

const LiveMap = ({ searchQuery = '' }) => {
  const { liveAmbulances } = useSocket();
  const { coords, setCoords, locate, locating } = useGeolocation();

  const [zones, setZones] = useState([]);
  const [roads, setRoads] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [popPoints, setPopPoints] = useState([]);
  const [satellites, setSatellites] = useState([]);
  const [safeZones, setSafeZones] = useState([]);
  const [selectedSafeId, setSelectedSafeId] = useState('');
  const [evacRoute, setEvacRoute] = useState(null);
  const [pointRisk, setPointRisk] = useState(null);

  const [layers, setLayers] = useState({
    zones: true,
    roads: true,
    ambulances: true,
    hospitals: true,
    heatmap: true,
    satellite: true,
  });

  useEffect(() => {
    const loadAll = async () => {
      const [z, r, a, h, p, s, safe] = await Promise.all([
        api.get('/zones'),
        api.get('/roads'),
        api.get('/ambulances'),
        api.get('/hospitals'),
        fetchPopulationPoints(),
        api.get('/satellite'),
        fetchSafeLocations(coords.lat, coords.lng),
      ]);
      setZones(z.data.data || []);
      setRoads(r.data.data || []);
      setAmbulances(a.data.data || []);
      setHospitals(h.data.data || []);
      setPopPoints(p || []);
      setSatellites(s.data.data || []);
      setSafeZones(safe || []);
      if (safe?.[0]) setSelectedSafeId(safe[0]._id);
    };
    loadAll();
  }, [coords.lat, coords.lng]);

  const handleMapClick = async (pt) => {
    setCoords(pt);
    try {
      const risk = await fetchRiskScore(pt.lat, pt.lng);
      setPointRisk(risk);
    } catch {
      // Ignore transient error
    }
  };

  const handleComputeEvac = async () => {
    const target = safeZones.find((s) => s._id === selectedSafeId) || safeZones[0];
    if (!target) return toast.error('No safe zone available');
    try {
      const route = await fetchEvacuationRoute(
        coords.lat,
        coords.lng,
        target.center.lat,
        target.center.lng
      );
      setEvacRoute(route);
      toast.success(`Evacuation route ready (${route.distanceKm} km, ${route.durationMinutes} min)`);
    } catch {
      toast.error('Failed to compute evacuation route');
    }
  };

  const toggleLayer = (key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const q = searchQuery.toLowerCase();
  const filteredAmbulances = (liveAmbulances.length ? liveAmbulances : ambulances).filter(
    (a) => !q || a.name.toLowerCase().includes(q) || a.location?.area?.toLowerCase().includes(q)
  );
  const filteredHospitals = hospitals.filter(
    (h) => !q || h.name.toLowerCase().includes(q) || h.address.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Live Tactical Disaster Map</h1>
          <p className="text-xs text-slate-400">
            Click anywhere on the map to inspect AI Risk Score or set your evacuation origin.
          </p>
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-400 mr-1" />
          {Object.entries(layers).map(([key, active]) => (
            <button
              key={key}
              onClick={() => toggleLayer(key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize border transition ${
                active
                  ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-300'
                  : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map + Side Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 space-y-3">
          <DisasterMap
            height="64vh"
            zones={zones}
            roads={roads}
            ambulances={filteredAmbulances}
            hospitals={filteredHospitals}
            populationPoints={popPoints}
            satelliteImages={satellites}
            evacuationRoute={evacRoute}
            selectedPoint={coords}
            onMapClick={handleMapClick}
            layers={layers}
          />

          {/* Legend */}
          <div className="glass-card flex flex-wrap items-center gap-4 px-4 py-2.5 text-xs">
            <span className="font-semibold text-slate-300">Legend:</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Critical Zone / Flooded Road</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> High Risk / Damaged</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Warning / Heavy Traffic</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Safe Zone / Clear Road</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Evacuation Route / Satellite Box</span>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="space-y-4">
          <Card glow className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Route className="h-4 w-4 text-cyan-400" /> Dynamic Evacuation
              </h3>
              <Button size="sm" variant="secondary" onClick={locate} disabled={locating}>
                <Crosshair className="h-3.5 w-3.5" />
                GPS
              </Button>
            </div>

            <div className="text-xs font-mono text-slate-300 bg-white/5 rounded-xl p-2.5">
              Origin: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Destination Safe Zone</label>
              <select
                value={selectedSafeId}
                onChange={(e) => setSelectedSafeId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-xs text-white"
              >
                {safeZones.map((sz) => (
                  <option key={sz._id} value={sz._id}>
                    {sz.name} ({sz.distanceKm} km)
                  </option>
                ))}
              </select>
            </div>

            <Button onClick={handleComputeEvac} className="w-full">
              <Navigation className="h-4 w-4" />
              Compute Safe Route
            </Button>

            {evacRoute && (
              <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Distance / ETA</span>
                  <span className="font-mono font-bold text-cyan-300">
                    {evacRoute.distanceKm} km • {evacRoute.durationMinutes} min
                  </span>
                </div>
                {evacRoute.hazardsDetected?.length > 0 && (
                  <p className="text-amber-300">
                    Avoided hazards near: {evacRoute.hazardsDetected.join(', ')}
                  </p>
                )}
                <div className="max-h-40 overflow-y-auto space-y-1.5 pt-1">
                  {evacRoute.steps?.map((st) => (
                    <div key={st.index} className="rounded-lg bg-white/5 p-2 text-[11px] text-slate-300">
                      <span className="font-mono text-cyan-400 mr-1.5">{st.index}.</span>
                      {st.instruction}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {pointRisk ? (
            <RiskGauge
              score={pointRisk.score}
              zoneName={pointRisk.nearestZone?.name || 'Selected Point'}
              breakdown={pointRisk.breakdown}
            />
          ) : (
            <Card>
              <p className="text-xs text-slate-400">
                Click any location on the map to run live AI Risk Scoring (`rainfall`, `terrain`, `population`, `road blockage`).
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
