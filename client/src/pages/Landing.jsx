import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Ambulance,
  Hospital,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  CloudRainWind,
  HeartPulse,
  FileDown,
  Satellite,
  BrainCircuit,
  CarFront,
  QrCode,
} from 'lucide-react';
import api from '../services/api';
import { fetchOverviewStats, fetchPredictions, fetchWeather, fetchPopulationPoints } from '../services/aiService';
import { useSocket } from '../hooks/useSocket';
import KpiCard from '../components/dashboard/KpiCard';
import RiskGauge from '../components/dashboard/RiskGauge';
import AlertsFeed from '../components/dashboard/AlertsFeed';
import AiDecisionCard from '../components/dashboard/AiDecisionCard';
import DisasterMap from '../components/map/DisasterMap';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import { exportSitrepPdf } from '../utils/pdfExport';

const Landing = () => {
  const { liveAmbulances, liveAlerts } = useSocket();
  const [overview, setOverview] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [weather, setWeather] = useState(null);
  const [mapData, setMapData] = useState({
    zones: [],
    roads: [],
    ambulances: [],
    hospitals: [],
    popPoints: [],
    satellites: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, pred, w, zonesRes, roadsRes, ambRes, hospRes, popRes, satRes] =
          await Promise.all([
            fetchOverviewStats(),
            fetchPredictions(),
            fetchWeather(19.076, 72.8777),
            api.get('/zones'),
            api.get('/roads'),
            api.get('/ambulances'),
            api.get('/hospitals'),
            fetchPopulationPoints(),
            api.get('/satellite'),
          ]);

        setOverview(ov);
        setPredictions(pred);
        setWeather(w);
        setMapData({
          zones: zonesRes.data.data || [],
          roads: roadsRes.data.data || [],
          ambulances: ambRes.data.data || [],
          hospitals: hospRes.data.data || [],
          popPoints: popRes || [],
          satellites: satRes.data.data || [],
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const mergedAmbulances = liveAmbulances.length ? liveAmbulances : mapData.ambulances;
  const kpis = overview?.kpis || {};

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="hero-gradient relative overflow-hidden rounded-2xl border border-sky-400/30 dark:border-cyan-400/25 p-6 sm:p-8 shadow-lightGlow dark:shadow-glow"
      >
        {/* Animated ambient radar rings */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-sky-500/20 dark:border-cyan-400/15 animate-radar-spin" />
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-dashed border-sky-500/25 dark:border-cyan-300/20 animate-float-slow" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <Badge tone="cyan" pulse>
              RESCUE360 AERO-CYBER COMMAND • LIVE TELEMETRY
            </Badge>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              RESCUE360 AI Satellite Intelligence & Emergency Response
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Multi-spectral Earth observation, disaster risk prediction, YOLOv8 road accident detection,
              one-touch SOS QR passes, and real-time multi-agency fleet routing.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link to="/map">
                <Button>
                  <MapPin className="h-4 w-4" />
                  Tactical GIS Map
                </Button>
              </Link>
              <Link to="/sos">
                <Button variant="danger">
                  <QrCode className="h-4 w-4" />
                  SOS & QR Pass
                </Button>
              </Link>
              <Link to="/satellite">
                <Button variant="secondary">
                  <Satellite className="h-4 w-4" />
                  Satellite EO
                </Button>
              </Link>
              <Link to="/accidents">
                <Button variant="secondary">
                  <CarFront className="h-4 w-4" />
                  Accident CV
                </Button>
              </Link>
              <Button
                variant="secondary"
                onClick={() =>
                  exportSitrepPdf({
                    title: 'RESCUE360 Command SITREP',
                    kpis,
                    alerts: liveAlerts,
                    recommendations: predictions?.recommendations || [],
                  })
                }
              >
                <FileDown className="h-4 w-4" />
                Export SITREP PDF
              </Button>
            </div>
          </div>

          {/* Live Weather Mini Widget */}
          {weather && (
            <div className="glass-card min-w-[260px] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-cyan-300 flex items-center gap-1.5">
                  <CloudRainWind className="h-4 w-4" /> Weather Telemetry
                </span>
                <Badge tone={weather.warnings?.length ? 'high' : 'safe'}>
                  {weather.current.condition}
                </Badge>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-3xl font-bold text-white">
                  {weather.current.temp}°C
                </span>
                <span className="text-xs font-mono text-slate-300">
                  Rain: {weather.current.rainMm} mm/h
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Wind: {weather.current.windKmh} km/h • Humidity: {weather.current.humidity}%
              </p>
            </div>
          )}
        </div>
      </motion.section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <KpiCard
          index={0}
          title="Ambulances"
          value={kpis.totalAmbulances ?? 0}
          subtitle={`${kpis.availableAmbulances ?? 0} Available • ${kpis.onMissionAmbulances ?? 0} Active`}
          icon={Ambulance}
          tone="cyan"
          live
        />
        <KpiCard
          index={1}
          title="Hospitals"
          value={kpis.totalHospitals ?? 0}
          subtitle={`${kpis.availableBeds ?? 0} Beds • ${kpis.icuBeds ?? 0} ICU`}
          icon={Hospital}
          tone="info"
          live
        />
        <KpiCard
          index={2}
          title="Active Alerts"
          value={liveAlerts.length || kpis.activeAlerts || 0}
          subtitle="Socket.io real-time push"
          icon={AlertTriangle}
          tone="danger"
          live
        />
        <KpiCard
          index={3}
          title="High-Risk Zones"
          value={`${kpis.highRiskZones ?? 0}/${kpis.totalZones ?? 0}`}
          subtitle={`Avg Risk: ${kpis.avgRiskScore ?? 0}/100`}
          icon={ShieldCheck}
          tone="warning"
        />
        <KpiCard
          index={4}
          title="Evacuations Active"
          value={(kpis.evacuationsInProgress ?? 0).toLocaleString()}
          subtitle={`${kpis.disruptedRoads ?? 0} Disrupted Corridors`}
          icon={MapPin}
          tone="safe"
        />
      </section>

      {/* Central Hero Map */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">Live Tactical Disaster Map</h2>
            <p className="text-xs text-slate-400">
              Showing emergency zones, road conditions, population density heatmap, live ambulances, and hospital nodes
            </p>
          </div>
          <Link to="/map" className="text-xs font-semibold text-cyan-400 hover:underline">
            Full Interactive Controls & Evacuation Router →
          </Link>
        </div>

        <DisasterMap
          height="58vh"
          zones={mapData.zones}
          roads={mapData.roads}
          ambulances={mergedAmbulances}
          hospitals={mapData.hospitals}
          populationPoints={mapData.popPoints}
          satelliteImages={mapData.satellites}
        />
      </section>

      {/* Bottom Intelligence Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RiskGauge
          score={kpis.avgRiskScore || 62}
          zoneName="Metropolitan Aggregate Index"
          breakdown={predictions?.predictions?.[0]?.breakdown}
        />
        <AlertsFeed alerts={liveAlerts} />
        <AiDecisionCard recommendations={predictions?.recommendations || []} />
      </section>

      {/* 6 Core Intelligence Modules Launchpad */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            to: '/satellite',
            title: 'AI Satellite Intelligence',
            desc: 'Before/After EO slider, NDWI flood & dNBR wildfire severity mapping',
            icon: Satellite,
            badge: 'EO / SAR',
          },
          {
            to: '/predictions',
            title: 'AI Disaster Prediction',
            desc: 'Flood, landslide, wildfire & cyclone modeling with Explainable AI',
            icon: BrainCircuit,
            badge: '0-100 RISK',
          },
          {
            to: '/accidents',
            title: 'Road Accident CV & Hotspots',
            desc: 'YOLOv8 CCTV collision boxes & DBSCAN cluster heatmaps',
            icon: CarFront,
            badge: 'YOLOv8',
          },
          {
            to: '/sos',
            title: 'Emergency SOS & QR Pass',
            desc: 'One-touch GPS distress beacon with printable encrypted QR pass',
            icon: QrCode,
            badge: 'INSTANT',
          },
          {
            to: '/ambulances',
            title: 'Multi-Agency Fleet Telemetry',
            desc: 'Live Socket.IO GPS tracking across Medical, Fire, Rescue & Police',
            icon: Ambulance,
            badge: 'SOCKET.IO',
          },
          {
            to: '/safe-zones',
            title: 'Hospitals & Relief Shelters',
            desc: 'ICU beds, oxygen stock, food packs, water & medical kits inventory',
            icon: HeartPulse,
            badge: 'TRIAGE',
          },
        ].map((mod) => (
          <Link key={mod.to} to={mod.to}>
            <Card glow className="h-full hover:border-[#00E5FF]/50 transition">
              <div className="flex items-center justify-between">
                <mod.icon className="h-5 w-5 text-[#00E5FF]" />
                <Badge tone="cyan">{mod.badge}</Badge>
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">{mod.title}</h3>
              <p className="mt-1 text-xs text-slate-400">{mod.desc}</p>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
};

export default Landing;
