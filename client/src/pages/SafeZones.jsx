import React, { useEffect, useState } from 'react';
import { ShieldCheck, Navigation, Crosshair, Package } from 'lucide-react';
import api from '../services/api';
import { fetchSafeLocations, fetchEvacuationRoute } from '../services/aiService';
import { useGeolocation } from '../hooks/useGeolocation';
import DisasterMap from '../components/map/DisasterMap';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

const SafeZones = () => {
  const { coords, locate, locating } = useGeolocation();
  const [safeZones, setSafeZones] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [route, setRoute] = useState(null);
  const [activeZone, setActiveZone] = useState(null);

  useEffect(() => {
    fetchSafeLocations(coords.lat, coords.lng).then((data) => {
      setSafeZones(data || []);
      if (data?.[0]) setActiveZone(data[0]);
    });
    api.get('/resources/shelters').then((res) => setShelters(res.data?.data || [])).catch(() => {});
  }, [coords.lat, coords.lng]);

  const navigateToSafeZone = async (zone) => {
    setActiveZone(zone);
    const r = await fetchEvacuationRoute(coords.lat, coords.lng, zone.center.lat, zone.center.lng);
    setRoute(r);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">AI Safe Location Finder</h1>
          <p className="text-xs text-slate-400">
            Ranked by disaster risk, road accessibility, population capacity, and nearby medical resources
          </p>
        </div>
        <Button variant="secondary" onClick={locate} disabled={locating}>
          <Crosshair className="h-4 w-4" />
          Use My GPS ({coords.lat.toFixed(3)}, {coords.lng.toFixed(3)})
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-3">
          {safeZones.map((sz, idx) => (
            <Card
              key={sz._id}
              glow
              className={`cursor-pointer ${activeZone?._id === sz._id ? 'border-emerald-400/50' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-400">
                    Rank #{idx + 1} • Safety {sz.safetyRankScore}/100
                  </span>
                  <h3 className="font-bold text-white">{sz.name}</h3>
                </div>
                <Badge tone="safe">{sz.distanceKm} km</Badge>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-center">
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="font-mono font-bold text-emerald-400">{sz.riskScore}/100</p>
                  <p className="text-[10px] text-slate-400">Risk</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="font-mono font-bold text-cyan-300">{sz.roadAccessScore}%</p>
                  <p className="text-[10px] text-slate-400">Road Access</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="font-mono font-bold text-white">{sz.resources?.shelters}</p>
                  <p className="text-[10px] text-slate-400">Shelters</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Package className="h-3.5 w-3.5 text-cyan-400" />
                  {sz.resources?.foodPacks} Food • {sz.resources?.waterLiters}L Water
                </span>
                <Button size="sm" variant="success" onClick={() => navigateToSafeZone(sz)}>
                  <Navigation className="h-3.5 w-3.5" />
                  Route
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-3">
          <DisasterMap
            height="62vh"
            zones={safeZones}
            evacuationRoute={route}
            selectedPoint={coords}
            layers={{ zones: true, roads: false, ambulances: false, hospitals: false, heatmap: false, satellite: false }}
          />
          {route && (
            <Card>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Evacuation Corridor to {activeZone?.name}
                </h3>
                <Badge tone="cyan">
                  {route.distanceKm} km • {route.durationMinutes} min
                </Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {route.steps?.map((s) => (
                  <div key={s.index} className="rounded-lg bg-white/5 p-2 text-slate-300">
                    <span className="font-mono text-cyan-400 mr-1">{s.index}.</span>
                    {s.instruction}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Relief Camps & Shelter Inventory */}
      {shelters.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Package className="h-4 w-4 text-[#00E5FF]" />
            Verified Relief Camps & Resource Stock
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {shelters.map((sh) => (
              <Card key={sh._id || sh.shelterId} glow className="space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] text-[#00E5FF]">{sh.shelterId}</p>
                    <h3 className="font-bold text-white">{sh.name}</h3>
                  </div>
                  <Badge tone={sh.status === 'Operational' ? 'safe' : 'warning'}>{sh.status}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-center">
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-emerald-400 font-bold">{sh.availableBeds}/{sh.totalBeds}</p>
                    <p className="text-[10px] text-slate-400">Beds</p>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-[#00E5FF] font-bold">{sh.foodPacks}</p>
                    <p className="text-[10px] text-slate-400">Food Packs</p>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-sky-400 font-bold">{sh.waterLiters}L</p>
                    <p className="text-[10px] text-slate-400">Water</p>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-amber-400 font-bold">{sh.medicalKits}</p>
                    <p className="text-[10px] text-slate-400">Med Kits</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SafeZones;
