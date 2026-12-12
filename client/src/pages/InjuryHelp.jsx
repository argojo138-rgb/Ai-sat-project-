import React, { useState } from 'react';
import { HeartPulse, Crosshair, Ambulance, Hospital, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useGeolocation } from '../hooks/useGeolocation';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const InjuryHelp = () => {
  const { coords, setCoords, locate, locating } = useGeolocation();
  const [injuryType, setInjuryType] = useState('trauma');
  const [injuries, setInjuries] = useState(1);
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/incidents', {
        type: injuryType,
        injuries: Number(injuries),
        location: { lat: Number(coords.lat), lng: Number(coords.lng), address },
        description,
        reporterContact,
      });
      setResults(data.recommendations);
      toast.success('Incident logged! Nearest ambulances & hospitals matched.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not log incident');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <HeartPulse className="h-5 w-5 text-red-400" /> Citizen Injury Assistance & Smart Dispatch
        </h1>
        <p className="text-xs text-slate-400">
          Submit location & injury category to instantly rank top 3 ambulances + top 3 hospitals by ETA, ICU capability, and bed availability.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card glow>
          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Emergency Triage Form</span>
              <Button type="button" size="sm" variant="secondary" onClick={locate} disabled={locating}>
                <Crosshair className="h-3.5 w-3.5" />
                {locating ? 'Locating...' : 'Auto GPS'}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={coords.lat}
                  onChange={(e) => setCoords({ ...coords, lat: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={coords.lng}
                  onChange={(e) => setCoords({ ...coords, lng: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Injury / Emergency Type</label>
              <select
                value={injuryType}
                onChange={(e) => setInjuryType(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
              >
                <option value="trauma">Severe Trauma / Crush</option>
                <option value="cardiac">Cardiac Emergency</option>
                <option value="respiratory">Respiratory / Near-Drowning</option>
                <option value="burn">Burn Injury</option>
                <option value="fracture">Fracture / Orthopedic</option>
                <option value="general">General Medical Aid</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Injured Count</label>
                <input
                  type="number"
                  min="1"
                  value={injuries}
                  onChange={(e) => setInjuries(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Callback Phone</label>
                <input
                  value={reporterContact}
                  onChange={(e) => setReporterContact(e.target.value)}
                  placeholder="+91-98..."
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Landmark / Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Near Kurla Station West"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Situation Details</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe consciousness, bleeding, trapped access..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>

            <Button type="submit" variant="danger" disabled={submitting} className="w-full">
              <Send className="h-4 w-4" />
              {submitting ? 'Matching Resources...' : 'Find Nearest Ambulances & Hospitals'}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-2 space-y-5">
          {!results ? (
            <Card className="flex h-full min-h-[300px] items-center justify-center text-center text-sm text-slate-400">
              Submit the injury form to calculate Haversine ETA + ICU capability matches.
            </Card>
          ) : (
            <>
              <Card glow>
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Ambulance className="h-4 w-4 text-cyan-400" /> Top 3 Ranked Ambulances
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(results.ambulances || []).map((a, idx) => (
                    <div key={a._id} className="rounded-xl border border-cyan-400/20 bg-white/5 p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-cyan-300">#{idx + 1} MATCH</span>
                        <Badge tone="safe">{a.etaMinutes} min ETA</Badge>
                      </div>
                      <p className="font-bold text-white text-sm">{a.name}</p>
                      <p className="text-xs text-slate-400">{a.type} • {a.distanceKm} km away</p>
                      <p className="text-[11px] text-emerald-400">{a.capabilityMatch} Capability</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card glow>
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Hospital className="h-4 w-4 text-blue-400" /> Top 3 Ranked Receiving Hospitals
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(results.hospitals || []).map((h, idx) => (
                    <div key={h._id} className="rounded-xl border border-blue-400/20 bg-white/5 p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-blue-300">#{idx + 1} FACILITY</span>
                        <Badge tone="info">{h.etaMinutes} min</Badge>
                      </div>
                      <p className="font-bold text-white text-sm">{h.name}</p>
                      <p className="text-xs text-slate-400">{h.distanceKm} km • {h.status}</p>
                      <p className="text-xs font-mono text-emerald-400">
                        {h.beds?.available} Beds | {h.beds?.icu} ICU
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default InjuryHelp;
