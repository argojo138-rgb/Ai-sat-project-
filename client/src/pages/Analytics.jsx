import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, FileDown } from 'lucide-react';
import { fetchOverviewStats, fetchPredictions } from '../services/aiService';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import AiDecisionCard from '../components/dashboard/AiDecisionCard';
import { exportSitrepPdf } from '../utils/pdfExport';

const PIE_COLORS = ['#22C55E', '#22D3EE', '#94A3B8'];

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [predictions, setPredictions] = useState(null);

  useEffect(() => {
    Promise.all([fetchOverviewStats(), fetchPredictions()]).then(([s, p]) => {
      setStats(s);
      setPredictions(p);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" /> AI Disaster Prediction & Analytics
          </h1>
          <p className="text-xs text-slate-400">
            Zone risk forecasting, fleet utilization, road disruption telemetry, and AI recommendations
          </p>
        </div>
        <Button
          onClick={() =>
            exportSitrepPdf({
              title: 'Aegis Analytics & Prediction Report',
              kpis: stats?.kpis || {},
              recommendations: predictions?.recommendations || [],
            })
          }
        >
          <FileDown className="h-4 w-4" />
          Export PDF Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card glow>
          <h3 className="text-sm font-semibold text-white mb-4">Zone Risk Score Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.zoneRiskSeries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0F1A2E', color: '#E5E7EB', borderColor: 'rgba(0,229,255,0.3)', borderRadius: '12px' }} />
                <Bar dataKey="riskScore" name="Risk Score" fill="#22D3EE" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card glow>
          <h3 className="text-sm font-semibold text-white mb-4">Ambulance Fleet Readiness</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.ambulanceStatusBreakdown || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                  label
                >
                  {(stats?.ambulanceStatusBreakdown || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0F1A2E', color: '#E5E7EB', borderColor: 'rgba(0,229,255,0.3)', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card glow>
            <h3 className="text-sm font-semibold text-white mb-3">
              AI Disaster Zone Predictions (Next 24–48h)
            </h3>
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {(predictions?.predictions || []).map((p) => (
                <div
                  key={p.zoneId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{p.zoneName}</p>
                    <p className="text-slate-400">{p.likelyDisaster}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right font-mono">
                      <p className="text-cyan-300 font-bold">{p.predictedRiskScore}/100</p>
                      <p className="text-[10px] text-slate-400">{p.confidencePercent}% conf.</p>
                    </div>
                    <Badge tone={p.predictedRiskScore >= 75 ? 'critical' : p.predictedRiskScore >= 55 ? 'high' : 'safe'}>
                      {p.currentType}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <AiDecisionCard recommendations={predictions?.recommendations || []} />
      </div>
    </div>
  );
};

export default Analytics;
