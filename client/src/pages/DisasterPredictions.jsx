import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Circle, Tooltip } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  CloudRainWind,
  Mountain,
  Flame,
  Wind,
  X,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { fetchPredictions } from '../services/aiService';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

const HAZARD_META = [
  { key: 'flood', label: 'Flood', icon: CloudRainWind, color: '#00E5FF' },
  { key: 'landslide', label: 'Landslide', icon: Mountain, color: '#FF9500' },
  { key: 'wildfire', label: 'Wildfire', icon: Flame, color: '#FF3B30' },
  { key: 'cyclone', label: 'Cyclone', icon: Wind, color: '#0099FF' },
];

const DisasterPredictions = () => {
  const [data, setData] = useState(null);
  const [activeHazard, setActiveHazard] = useState('all');
  const [drawerZone, setDrawerZone] = useState(null);

  useEffect(() => {
    fetchPredictions().then(setData);
  }, []);

  const predictions = data?.predictions || [];
  const filtered = predictions.filter((p) => {
    if (activeHazard === 'all') return true;
    return (p.primaryHazard || '').toLowerCase() === activeHazard;
  });

  const getContourColor = (score) =>
    score >= 75 ? '#FF3B30' : score >= 55 ? '#FF9500' : score >= 35 ? '#0099FF' : '#10B981';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="cyan" pulse>
            PREDICTIVE TELEMETRY • EXPLAINABLE AI
          </Badge>
          <h1 className="mt-1 text-2xl font-extrabold text-white flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-[#00E5FF]" />
            AI Disaster Prediction Engine
          </h1>
          <p className="text-xs text-slate-400">
            Multi-hazard forecasting (Flood, Landslide, Wildfire, Cyclone) with contour heatmaps and Explainable AI rationale
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveHazard('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
              activeHazard === 'all'
                ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF]'
                : 'border-white/10 bg-white/5 text-slate-400'
            }`}
          >
            All Hazards
          </button>
          {HAZARD_META.map((h) => (
            <button
              key={h.key}
              onClick={() => setActiveHazard(h.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition flex items-center gap-1.5 ${
                activeHazard === h.key
                  ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF]'
                  : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              <h.icon className="h-3.5 w-3.5" />
              {h.label}
            </button>
          ))}
        </div>
      </div>

      {/* Risk Contour Map */}
      <Card glow className="p-3">
        <div className="flex items-center justify-between px-2 pb-2">
          <span className="text-xs font-mono uppercase text-[#00E5FF]">
            Predictive Evacuation Risk Contours (Click zone card below for Explainable AI Drawer)
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            Trigger Rain: {data?.weatherTrigger?.rainMm ?? 0} mm/h • Wind: {data?.weatherTrigger?.windKmh ?? 0} km/h
          </span>
        </div>
        <div className="h-80 w-full overflow-hidden rounded-xl border border-white/10">
          <MapContainer center={[19.076, 72.8777]} zoom={11} className="h-full w-full">
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filtered.map((z) => {
              const score =
                activeHazard === 'all'
                  ? z.predictedRiskScore
                  : z.hazardScores?.[activeHazard] ?? z.predictedRiskScore;
              const color = getContourColor(score);
              return z.center?.lat ? (
                <Circle
                  key={z.zoneId}
                  center={[z.center.lat, z.center.lng]}
                  radius={900 + score * 12}
                  pathOptions={{
                    color,
                    fillColor: color,
                    fillOpacity: 0.25,
                    weight: 2,
                  }}
                  eventHandlers={{
                    click: () => setDrawerZone(z),
                  }}
                >
                  <Tooltip>
                    <div className="text-xs">
                      <p className="font-bold">{z.zoneName}</p>
                      <p>Primary: {z.primaryHazard} ({score}/100)</p>
                      <p className="text-[10px]">Click to open AI Rationale</p>
                    </div>
                  </Tooltip>
                </Circle>
              ) : null;
            })}
          </MapContainer>
        </div>
      </Card>

      {/* Multi-Source Risk Scoring Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((zone) => (
          <Card key={zone.zoneId} glow className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">{zone.zoneName}</h3>
                <p className="text-[11px] text-slate-400">{zone.likelyDisaster}</p>
              </div>
              <Badge
                tone={
                  zone.predictedRiskScore >= 75
                    ? 'critical'
                    : zone.predictedRiskScore >= 55
                      ? 'high'
                      : 'safe'
                }
              >
                {zone.predictedRiskScore}/100
              </Badge>
            </div>

            {/* 4-Hazard Mini Grid */}
            <div className="grid grid-cols-4 gap-1.5 font-mono text-center text-[11px]">
              {HAZARD_META.map((h) => (
                <div key={h.key} className="rounded-lg bg-white/5 border border-white/10 py-1.5">
                  <p className="text-[9px] text-slate-400 uppercase">{h.label}</p>
                  <p className="font-bold" style={{ color: h.color }}>
                    {zone.hazardScores?.[h.key] ?? 0}%
                  </p>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-300 line-clamp-2">{zone.rationale}</p>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-mono text-slate-400">
                Confidence: {zone.confidencePercent}%
              </span>
              <Button size="sm" variant="secondary" onClick={() => setDrawerZone(zone)}>
                <Info className="h-3.5 w-3.5" /> Explainable AI
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Explainable AI Rationale Slide-Over Drawer */}
      <AnimatePresence>
        {drawerZone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
            onClick={() => setDrawerZone(null)}
          >
            <motion.aside
              initial={{ x: 420 }}
              animate={{ x: 0 }}
              exit={{ x: 420 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-md overflow-y-auto border-l border-sky-200 dark:border-[#00E5FF]/25 bg-white dark:bg-[#0F1A2E] p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <Badge tone="cyan">EXPLAINABLE AI RATIONALE</Badge>
                  <h2 className="mt-2 text-lg font-extrabold text-white">{drawerZone.zoneName}</h2>
                  <p className="text-xs text-slate-400">{drawerZone.likelyDisaster}</p>
                </div>
                <button
                  onClick={() => setDrawerZone(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="rounded-xl border border-[#FF9500]/30 bg-[#FF9500]/10 p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase text-[#FF9500] flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" /> AI Causal Summary
                </p>
                <p className="text-xs text-white leading-relaxed">{drawerZone.rationale}</p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Telemetry Factor Contributions
                </h3>
                {(drawerZone.drivers || []).map((drv) => (
                  <div key={drv.factor} className="space-y-1.5 rounded-xl bg-white/5 p-3 border border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{drv.factor}</span>
                      <span className="font-mono text-[#00E5FF]">{drv.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0099FF] to-[#00E5FF]"
                        style={{ width: `${drv.contribution}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Model Weight: {drv.weight}%</span>
                      <span>Impact Score: {drv.contribution}/100</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DisasterPredictions;
