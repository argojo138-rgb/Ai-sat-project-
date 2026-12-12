import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

const RoadForm = ({ initialData = null, onSubmit, loading }) => {
  const [form, setForm] = useState({
    name: '',
    condition: 'flooded',
    severity: 7,
    clearedIn: '4 hrs',
    coordinatesText: '[[19.065,72.871],[19.075,72.882],[19.085,72.891]]',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        condition: initialData.condition || 'clear',
        severity: initialData.severity ?? 3,
        clearedIn: initialData.clearedIn || 'Operational',
        coordinatesText: JSON.stringify(initialData.coordinates || []),
      });
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    let coordinates = [];
    try {
      coordinates = JSON.parse(form.coordinatesText);
    } catch {
      coordinates = [];
    }
    onSubmit({
      name: form.name,
      condition: form.condition,
      severity: Number(form.severity),
      clearedIn: form.clearedIn,
      coordinates,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Road / Corridor Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Condition</label>
          <select
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option value="blocked">Blocked</option>
            <option value="flooded">Flooded</option>
            <option value="damaged">Damaged</option>
            <option value="traffic-heavy">Traffic Heavy</option>
            <option value="clear">Clear</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Severity (1-10)</label>
          <input
            type="number"
            min="1"
            max="10"
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Estimated Clearance Time</label>
          <input
            value={form.clearedIn}
            onChange={(e) => setForm({ ...form, clearedIn: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Polyline Coordinates [[lat,lng], ...]</label>
        <textarea
          rows={3}
          value={form.coordinatesText}
          onChange={(e) => setForm({ ...form, coordinatesText: e.target.value })}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-mono text-white"
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Road' : 'Add Road'}
        </Button>
      </div>
    </form>
  );
};

export default RoadForm;
