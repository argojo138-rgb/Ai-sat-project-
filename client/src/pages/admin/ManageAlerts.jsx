import React, { useEffect, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

const ManageAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [zones, setZones] = useState([]);
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'evacuation',
    severity: 'critical',
    zoneName: 'All Sectors',
  });
  const [sending, setSending] = useState(false);

  const loadData = async () => {
    const [a, z] = await Promise.all([api.get('/alerts'), api.get('/zones')]);
    setAlerts(a.data.data || []);
    setZones(z.data.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('/alerts/broadcast', form);
      toast.success('Emergency alert broadcast to all connected citizens!');
      setForm({ title: '', message: '', type: 'evacuation', severity: 'critical', zoneName: 'All Sectors' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Broadcast failed');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/alerts/${id}`);
    toast.success('Alert deactivated');
    loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Emergency Alert Broadcast Console</h1>
        <p className="text-xs text-slate-400">Push real-time Socket.io alerts, Web Push notifications, and critical emails</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card glow>
          <form onSubmit={handleBroadcast} className="space-y-4 text-sm">
            <h3 className="font-semibold text-white">Compose Broadcast</h3>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Alert Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Immediate Evacuation Notice"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
                >
                  <option value="disaster">Disaster</option>
                  <option value="evacuation">Evacuation</option>
                  <option value="road_closure">Road Closure</option>
                  <option value="safety">Safety Notice</option>
                  <option value="weather">Weather</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Severity</label>
                <select
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Target Zone</label>
              <select
                value={form.zoneName}
                onChange={(e) => setForm({ ...form, zoneName: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
              >
                <option value="All Sectors">All Sectors</option>
                {zones.map((z) => (
                  <option key={z._id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Alert Message</label>
              <textarea
                required
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>
            <Button type="submit" variant="danger" disabled={sending} className="w-full">
              <Send className="h-4 w-4" />
              {sending ? 'Broadcasting...' : 'Broadcast Alert Now'}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-2 space-y-3">
          {alerts.map((a) => (
            <Card key={a._id} className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-white">{a.title}</h4>
                  <Badge tone={a.severity}>{a.severity}</Badge>
                </div>
                <p className="text-xs text-slate-300 mt-1">{a.message}</p>
                <p className="text-[11px] font-mono text-cyan-400 mt-1">{a.zoneName}</p>
              </div>
              <Button size="sm" variant="danger" onClick={() => handleDelete(a._id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageAlerts;
