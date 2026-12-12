import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

const ZoneForm = ({ initialData = null, onSubmit, loading }) => {
  const [form, setForm] = useState({
    name: '',
    type: 'warning',
    centerLat: 19.076,
    centerLng: 72.8777,
    population: 45000,
    riskScore: 55,
    evacuationsInProgress: 0,
    polygonText: '[[19.066,72.865],[19.066,72.890],[19.086,72.890],[19.086,72.865]]',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        type: initialData.type || 'warning',
        centerLat: initialData.center?.lat ?? 19.076,
        centerLng: initialData.center?.lng ?? 72.8777,
        population: initialData.population ?? 45000,
        riskScore: initialData.riskScore ?? 55,
        evacuationsInProgress: initialData.evacuationsInProgress ?? 0,
        polygonText: JSON.stringify(initialData.polygon || []),
      });
    }
  }, [initialData]);

  const generateBoxFromCenter = () => {
    const lat = Number(form.centerLat);
    const lng = Number(form.centerLng);
    const poly = [
      [Number((lat - 0.012).toFixed(5)), Number((lng - 0.015).toFixed(5))],
      [Number((lat - 0.012).toFixed(5)), Number((lng + 0.015).toFixed(5))],
      [Number((lat + 0.012).toFixed(5)), Number((lng + 0.015).toFixed(5))],
      [Number((lat + 0.012).toFixed(5)), Number((lng - 0.015).toFixed(5))],
    ];
    setForm((prev) => ({ ...prev, polygonText: JSON.stringify(poly) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let polygon = [];
    try {
      polygon = JSON.parse(form.polygonText);
    } catch {
      polygon = [];
    }
    onSubmit({
      name: form.name,
      type: form.type,
      center: { lat: Number(form.centerLat), lng: Number(form.centerLng) },
      population: Number(form.population),
      riskScore: Number(form.riskScore),
      evacuationsInProgress: Number(form.evacuationsInProgress),
      polygon,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Zone Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Zone Classification</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option value="critical">Critical</option>
            <option value="high">High Risk</option>
            <option value="warning">Warning</option>
            <option value="safe">Safe</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Center Lat</label>
          <input
            type="number"
            step="0.0001"
            value={form.centerLat}
            onChange={(e) => setForm({ ...form, centerLat: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Center Lng</label>
          <input
            type="number"
            step="0.0001"
            value={form.centerLng}
            onChange={(e) => setForm({ ...form, centerLng: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Population</label>
          <input
            type="number"
            value={form.population}
            onChange={(e) => setForm({ ...form, population: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">AI Risk Score (0-100)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={form.riskScore}
            onChange={(e) => setForm({ ...form, riskScore: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-slate-400">Polygon Coordinates [[lat,lng], ...]</label>
          <button
            type="button"
            onClick={generateBoxFromCenter}
            className="text-xs text-cyan-400 hover:underline"
          >
            Auto-generate from center
          </button>
        </div>
        <textarea
          rows={3}
          value={form.polygonText}
          onChange={(e) => setForm({ ...form, polygonText: e.target.value })}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-mono text-white"
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Zone' : 'Create Zone'}
        </Button>
      </div>
    </form>
  );
};

export default ZoneForm;
