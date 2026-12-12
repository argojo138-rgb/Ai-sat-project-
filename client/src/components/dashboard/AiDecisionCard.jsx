import React from 'react';
import { Cpu, ArrowRight } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

const AiDecisionCard = ({ recommendations = [] }) => {
  return (
    <Card glow>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">AI Emergency Decision System</h3>
        </div>
        <Badge tone="cyan" pulse>
          Heuristic Engine
        </Badge>
      </div>
      <div className="space-y-3">
        {recommendations.length === 0 ? (
          <p className="text-sm text-slate-400">Analyzing resource balance across sectors...</p>
        ) : (
          recommendations.map((rec) => (
            <div
              key={rec.id || rec.title}
              className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-3.5"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                  {rec.category}
                </span>
                <Badge tone={rec.priority}>{rec.priority}</Badge>
              </div>
              <p className="text-sm font-semibold text-white">{rec.title}</p>
              <p className="mt-1 text-xs text-slate-300">{rec.rationale}</p>
              <div className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-400">
                <ArrowRight className="h-3.5 w-3.5" />
                <span>Projected Impact: {rec.impact}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default AiDecisionCard;
