import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  ShieldAlert,
  Crosshair,
  QrCode,
  Printer,
  Send,
  ExternalLink,
  Ambulance,
  Hospital,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useGeolocation } from '../hooks/useGeolocation';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const SosGateway = () => {
  const { coords, setCoords, locate, locating } = useGeolocation();
  const [category, setCategory] = useState('SOS');
  const [injuries, setInjuries] = useState(1);
  const [address, setAddress] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [description, setDescription] = useState('');
  const [sending, setSending] = useState(false);

  const [dispatchedIncident, setDispatchedIncident] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!dispatchedIncident?.trackingCode) return;
    const trackUrl = `${window.location.origin}/track/${dispatchedIncident.trackingCode}`;
    const payload = JSON.stringify({
      code: dispatchedIncident.trackingCode,
      token: dispatchedIncident.qrToken,
      url: trackUrl,
    });
    QRCode.toDataURL(payload, {
      width: 220,
      margin: 2,
      color: { dark: '#070D19', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [dispatchedIncident]);

  const dispatchSos = async (e) => {
    if (e) e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/incidents', {
        type: category.toLowerCase(),
        category,
        injuries: Number(injuries),
        location: {
          lat: Number(coords.lat),
          lng: Number(coords.lng),
          address: address || 'Live GPS Emergency Coordinate',
        },
        reporterContact,
        description:
          description || `High-priority ${category} distress signal via RESCUE360 Citizen Gateway`,
      });
      setDispatchedIncident(data.data);
      setRecommendations(data.recommendations);
      toast.success(`SOS Dispatched! Tracking Pass ${data.data.trackingCode} generated.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'SOS dispatch failed. Call 112 immediately.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <Badge tone="critical" pulse>
            ONE-TOUCH EMERGENCY GATEWAY
          </Badge>
          <h1 className="mt-1 text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-[#FF3B30]" />
            SOS Dispatcher & Encrypted QR Pass
          </h1>
          <p className="text-xs text-slate-400">
            Capture live GPS, broadcast immediate dispatch telemetry, and generate a printable encrypted QR status pass
          </p>
        </div>
        <Link to="/track">
          <Button variant="secondary" size="sm">
            <QrCode className="h-4 w-4" /> Open Status Tracker
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* One-Touch SOS Form */}
        <Card glow className="space-y-4 no-print">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Emergency Beacon Configuration</h2>
            <Button type="button" size="sm" variant="secondary" onClick={locate} disabled={locating}>
              <Crosshair className="h-3.5 w-3.5" />
              {locating ? 'Acquiring GPS...' : 'Capture GPS'}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => dispatchSos()}
            disabled={sending}
            className="w-full rounded-2xl border border-[#FF3B30]/50 bg-gradient-to-r from-[#FF3B30] to-rose-600 py-5 px-4 text-center shadow-dangerGlow hover:brightness-110 active:scale-[0.99] transition"
          >
            <div className="flex items-center justify-center gap-2 text-white font-extrabold text-lg tracking-wide">
              <span className="h-3 w-3 rounded-full bg-white animate-ping" />
              <span className="keep-white">
                {sending ? 'TRANSMITTING SOS BEACON...' : 'ONE-TOUCH SOS EMERGENCY DISPATCH'}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-mono text-white/90 keep-white">
              GPS: {Number(coords.lat).toFixed(4)}, {Number(coords.lng).toFixed(4)} • Instant Nearest Unit Match
            </p>
          </button>

          <form onSubmit={dispatchSos} className="space-y-3 text-xs pt-2 border-t border-white/10">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Incident Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0F1A2E] px-3 py-2 text-white"
                >
                  <option value="SOS">SOS Distress</option>
                  <option value="Accident">Road Accident</option>
                  <option value="Flood">Flash Flood</option>
                  <option value="Landslide">Landslide</option>
                  <option value="Fire">Fire / Hazard</option>
                  <option value="Medical">Critical Medical</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Persons Affected</label>
                <input
                  type="number"
                  min="1"
                  value={injuries}
                  onChange={(e) => setInjuries(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="0.0001"
                value={coords.lat}
                onChange={(e) => setCoords({ ...coords, lat: Number(e.target.value) })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                placeholder="Latitude"
              />
              <input
                type="number"
                step="0.0001"
                value={coords.lng}
                onChange={(e) => setCoords({ ...coords, lng: Number(e.target.value) })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                placeholder="Longitude"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Landmark / Sector"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
              <input
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                placeholder="Callback Phone (+91...)"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>

            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe medical condition, hazards, or access instructions..."
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
            />

            <Button type="submit" disabled={sending} className="w-full">
              <Send className="h-4 w-4" /> Submit Detailed SOS & Generate Pass
            </Button>
          </form>
        </Card>

        {/* Encrypted QR Status Pass */}
        <Card glow className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <QrCode className="h-4 w-4 text-[#00E5FF]" />
              Printable Encrypted SOS Status Pass
            </h2>
            {dispatchedIncident && (
              <Button size="sm" variant="secondary" onClick={() => window.print()} className="no-print">
                <Printer className="h-3.5 w-3.5" /> Print Pass
              </Button>
            )}
          </div>

          {!dispatchedIncident ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 p-10 text-center space-y-3">
              <QrCode className="h-12 w-12 text-[#00E5FF]/60" />
              <p className="text-sm font-semibold text-white">No Active Pass Generated Yet</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Trigger the One-Touch SOS button or submit the form to receive an encrypted QR tracking pass and instant responder ETA.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <Link to="/track/R360-SOS101">
                  <Button size="sm" variant="secondary">
                    Preview Demo Pass R360-SOS101
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#00E5FF]/30 bg-slate-50 dark:bg-[#070D19] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="Incident QR Pass"
                    className="h-40 w-40 rounded-xl border-2 border-[#00E5FF] bg-white p-1.5"
                  />
                )}
                <div className="space-y-2 text-xs flex-1">
                  <Badge tone="critical">{dispatchedIncident.category} • {dispatchedIncident.status}</Badge>
                  <div>
                    <p className="text-[10px] font-mono text-slate-400">TRACKING CODE</p>
                    <p className="text-xl font-mono font-extrabold text-[#00E5FF]">
                      {dispatchedIncident.trackingCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono text-slate-400">ENCRYPTED PASS TOKEN</p>
                    <p className="font-mono text-[11px] text-emerald-400 break-all">
                      {dispatchedIncident.qrToken}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Location: {dispatchedIncident.location?.address} ({dispatchedIncident.location?.lat?.toFixed(4)},{' '}
                    {dispatchedIncident.location?.lng?.toFixed(4)})
                  </p>
                </div>
              </div>

              {recommendations?.ambulances?.[0] && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                  <div className="rounded-xl bg-white/5 p-3">
                    <p className="text-[10px] font-mono text-[#00E5FF] flex items-center gap-1">
                      <Ambulance className="h-3.5 w-3.5" /> ASSIGNED UNIT
                    </p>
                    <p className="font-bold text-white mt-1">
                      {recommendations.ambulances[0].name} ({recommendations.ambulances[0].type})
                    </p>
                    <p className="text-slate-400">
                      ETA {recommendations.ambulances[0].etaMinutes} min • {recommendations.ambulances[0].distanceKm} km
                    </p>
                  </div>
                  {recommendations?.hospitals?.[0] && (
                    <div className="rounded-xl bg-white/5 p-3">
                      <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <Hospital className="h-3.5 w-3.5" /> TARGET HOSPITAL
                      </p>
                      <p className="font-bold text-white mt-1">{recommendations.hospitals[0].name}</p>
                      <p className="text-slate-400">
                        ICU Beds: {recommendations.hospitals[0].beds?.icu} • {recommendations.hospitals[0].distanceKm} km
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end no-print">
                <Link to={`/track/${dispatchedIncident.trackingCode}`}>
                  <Button size="sm">
                    <ExternalLink className="h-3.5 w-3.5" /> Open Live Citizen Tracker
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default SosGateway;
