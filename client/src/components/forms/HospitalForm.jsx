import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

const HospitalForm = ({ initialData = null, onSubmit, loading }) => {
  const [form, setForm] = useState({
    name: '',
    address: '',
    lat: 19.076,
    lng: 72.8777,
    totalBeds: 250,
    availableBeds: 60,
    icuBeds: 20,
    ventilators: 15,
    oxygen: 200,
    bloodBankStatus: 'Adequate',
    specialties: 'Trauma, Emergency Care, Cardiology',
    contact: '',
    status: 'Open',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        address: initialData.address || '',
        lat: initialData.location?.lat ?? 19.076,
        lng: initialData.location?.lng ?? 72.8777,
        totalBeds: initialData.beds?.total ?? 250,
        availableBeds: initialData.beds?.available ?? 60,
        icuBeds: initialData.beds?.icu ?? 20,
        ventilators: initialData.beds?.ventilators ?? 15,
        oxygen: initialData.oxygen ?? 200,
        bloodBankStatus: initialData.bloodBank?.status || 'Adequate',
        specialties: (initialData.specialties || []).join(', '),
        contact: initialData.contact || '',
        status: initialData.status || 'Open',
      });
      setPreview(initialData.photo || '');
    }
  }, [initialData]);

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('address', form.address);
    fd.append('location', JSON.stringify({ lat: Number(form.lat), lng: Number(form.lng) }));
    fd.append(
      'beds',
      JSON.stringify({
        total: Number(form.totalBeds),
        available: Number(form.availableBeds),
        icu: Number(form.icuBeds),
        ventilators: Number(form.ventilators),
      })
    );
    fd.append('oxygen', String(form.oxygen));
    fd.append(
      'bloodBank',
      JSON.stringify({
        status: form.bloodBankStatus,
        units: initialData?.bloodBank?.units || {
          'O+': 40,
          'O-': 12,
          'A+': 30,
          'A-': 10,
          'B+': 35,
          'B-': 11,
          'AB+': 15,
          'AB-': 6,
        },
      })
    );
    fd.append('specialties', form.specialties);
    fd.append('contact', form.contact);
    fd.append('status', form.status);
    if (file) fd.append('photo', file);
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      <div className="flex items-center gap-4">
        {preview && (
          <img src={preview} alt="Hospital" className="h-16 w-24 rounded-xl object-cover border border-white/15" />
        )}
        <div>
          <label className="block text-xs text-slate-400 mb-1">Facility Photo</label>
          <input type="file" accept="image/*" onChange={handleFile} className="text-xs text-slate-300" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Hospital Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Address</label>
          <input
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Latitude</label>
          <input
            type="number"
            step="0.0001"
            value={form.lat}
            onChange={(e) => setForm({ ...form, lat: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Longitude</label>
          <input
            type="number"
            step="0.0001"
            value={form.lng}
            onChange={(e) => setForm({ ...form, lng: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Total Beds</label>
          <input
            type="number"
            value={form.totalBeds}
            onChange={(e) => setForm({ ...form, totalBeds: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Available Beds</label>
          <input
            type="number"
            value={form.availableBeds}
            onChange={(e) => setForm({ ...form, availableBeds: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">ICU Beds</label>
          <input
            type="number"
            value={form.icuBeds}
            onChange={(e) => setForm({ ...form, icuBeds: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Ventilators</label>
          <input
            type="number"
            value={form.ventilators}
            onChange={(e) => setForm({ ...form, ventilators: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Oxygen Units</label>
          <input
            type="number"
            value={form.oxygen}
            onChange={(e) => setForm({ ...form, oxygen: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Blood Bank Status</label>
          <select
            value={form.bloodBankStatus}
            onChange={(e) => setForm({ ...form, bloodBankStatus: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option>Adequate</option>
            <option>Low</option>
            <option>Critical</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option>Open</option>
            <option>Full</option>
            <option>Emergency Only</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Contact</label>
          <input
            required
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Specialties (comma-separated)</label>
          <input
            value={form.specialties}
            onChange={(e) => setForm({ ...form, specialties: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Hospital' : 'Add Hospital'}
        </Button>
      </div>
    </form>
  );
};

export default HospitalForm;
