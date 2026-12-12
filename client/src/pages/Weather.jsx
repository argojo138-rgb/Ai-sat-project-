import React, { useEffect, useState } from 'react';
import { CloudRainWind, Wind, Droplets, Gauge as GaugeIcon, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { fetchWeather } from '../services/aiService';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';

const PRESET_ZONES = [
  { name: 'Mumbai Central Grid', lat: 19.076, lng: 72.8777 },
  { name: 'Kurla Flood Basin', lat: 19.072, lng: 72.882 },
  { name: 'Colaba Coastal Surge', lat: 18.921, lng: 72.831 },
  { name: 'Powai Upland Hub', lat: 19.124, lng: 72.914 },
];

const Weather = () => {
  const [selected, setSelected] = useState(PRESET_ZONES[0]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchWeather(selected.lat, selected.lng)
      .then(setWeather)
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <CloudRainWind className="h-5 w-5 text-cyan-400" /> Weather & Cyclone Early Warning
          </h1>
          <p className="text-xs text-slate-400">
            OpenWeatherMap telemetry, precipitation intensity, and 5-day disaster forecast
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_ZONES.map((z) => (
            <button
              key={z.name}
              onClick={() => setSelected(z)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition ${
                selected.name === z.name
                  ? 'bg-cyan-400/20 border-cyan-400/40 text-cyan-300'
                  : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              {z.name}
            </button>
          ))}
        </div>
      </div>

      {loading || !weather ? (
        <Skeleton className="h-72" />
      ) : (
        <>
          {weather.warnings?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weather.warnings.map((w, i) => (
                <Card key={i} className="border-red-500/40 bg-red-500/10 flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-red-300 text-sm">{w.type}</h3>
                      <Badge tone={w.severity}>{w.severity}</Badge>
                    </div>
                    <p className="text-xs text-slate-200 mt-1">{w.message}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card glow>
              <p className="text-xs text-slate-400">Temperature</p>
              <p className="mt-2 font-mono text-3xl font-bold text-white">{weather.current.temp}°C</p>
              <p className="text-xs text-cyan-300 mt-1">{weather.current.description}</p>
            </Card>
            <Card glow>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5 text-blue-400" /> Rainfall Intensity
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-cyan-300">
                {weather.current.rainMm} <span className="text-sm">mm/h</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">Humidity: {weather.current.humidity}%</p>
            </Card>
            <Card glow>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Wind className="h-3.5 w-3.5 text-amber-400" /> Wind Speed
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-white">
                {weather.current.windKmh} <span className="text-sm">km/h</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">Visibility: {weather.current.visibilityKm} km</p>
            </Card>
            <Card glow>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <GaugeIcon className="h-3.5 w-3.5 text-emerald-400" /> Pressure
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-white">
                {weather.current.pressure} <span className="text-sm">hPa</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">Source: {weather.source}</p>
            </Card>
          </div>

          <Card glow>
            <h3 className="text-sm font-semibold text-white mb-4">5-Day Rainfall & Risk Forecast</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weather.forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F1A2E',
                      color: '#E5E7EB',
                      borderColor: 'rgba(0,229,255,0.3)',
                      borderRadius: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="rainMm"
                    name="Rain (mm)"
                    stroke="#22D3EE"
                    fill="#22D3EE"
                    fillOpacity={0.25}
                  />
                  <Area
                    type="monotone"
                    dataKey="windKmh"
                    name="Wind (km/h)"
                    stroke="#F59E0B"
                    fill="#F59E0B"
                    fillOpacity={0.15}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {weather.forecast.map((d) => (
              <Card key={d.date} className="text-center space-y-1.5">
                <p className="font-mono text-xs text-cyan-300">{d.date}</p>
                <p className="text-sm font-semibold text-white">{d.condition}</p>
                <p className="font-mono text-xs text-slate-300">
                  {d.tempMin}° / {d.tempMax}°C
                </p>
                <p className="font-mono text-xs text-blue-300">{d.rainMm} mm</p>
                <Badge tone={d.riskLevel === 'High' ? 'danger' : d.riskLevel === 'Moderate' ? 'warning' : 'safe'}>
                  {d.riskLevel} Risk
                </Badge>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;
