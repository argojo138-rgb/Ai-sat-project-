import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

const AmbulanceForm = ({ initialData = null, hospitals = [], onSubmit, loading }) => {
  const [form, setForm] = useState({
    name: '',
    regNo: '',
    driver: '',
    contact: '',
    type: 'ALS',
    capacity: 2,
    status: 'Available',
    lat: 19.076,
    lng: 72.8777,
    area: 'Central Sector',
    hospital: '',
    fuel: 90,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        regNo: initialData.regNo || '',
        driver: initialData.driver || '',
        contact: initialData.contact || '',
        type: initialData.type || 'ALS',
        capacity: initialData.capacity || 2,
        status: initialData.status || 'Available',
        lat: initialData.location?.lat ?? 19.076,
        lng: initialData.location?.lng ?? 72.8777,
        area: initialData.location?.area || '',
        hospital: initialData.hospital?._id || initialData.hospital || '',
        fuel: initialData.fuel ?? 85,
      });
      setPreview(initialData.photo || '');
    }
  }, [initialData]);

  const handleFileChange = (e) => {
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
    fd.append('regNo', form.regNo);
    fd.append('driver', form.driver);
    fd.append('contact', form.contact);
    fd.append('type', form.type);
    fd.append('capacity', String(form.capacity));
    fd.append('status', form.status);
    fd.append(
      'location',
      JSON.stringify({ lat: Number(form.lat), lng: Number(form.lng), area: form.area })
    );
    if (form.hospital) fd.append('hospital', form.hospital);
    fd.append('fuel', String(form.fuel));
    if (file) fd.append('photo', file);
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm">
      <div className="flex items-center gap-4">
        {preview && (
          <img
            src={preview}
            alt="Ambulance preview"
            className="h-16 w-24 rounded-xl object-cover border border-white/15"
          />
        )}
        <div className="flex-1">
          <label className="block text-xs text-slate-400 mb-1">Unit Photo</label>
          <input type="file" accept="image/*" onChange={handleFileChange} className="text-xs text-slate-300" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Call Sign / Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="AEGIS-MED-21"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Registration No.</label>
          <input
            required
            value={form.regNo}
            onChange={(e) => setForm({ ...form, regNo: e.target.value })}
            placeholder="MH-01-EM-2099"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Driver Name</label>
          <input
            required
            value={form.driver}
            onChange={(e) => setForm({ ...form, driver: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Driver Contact</label>
          <input
            required
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option>Basic</option>
            <option>ALS</option>
            <option>ICU</option>
            <option>Mobile ICU</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option>Available</option>
            <option>On Mission</option>
            <option>Offline</option>
          </select>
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
          <label className="block text-xs text-slate-400 mb-1">Sector Area</label>
          <input
            value={form.area}
            onChange={(e) => setForm({ ...form, area: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Assigned Hospital</label>
          <select
            value={form.hospital}
            onChange={(e) => setForm({ ...form, hospital: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#111C33] px-3 py-2 text-white"
          >
            <option value="">Unassigned</option>
            {hospitals.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Capacity</label>
          <input
            type="number"
            min="1"
            value={form.capacity}
            onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Fuel (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={form.fuel}
            onChange={(e) => setForm({ ...form, fuel: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Ambulance' : 'Register Ambulance'}
        </Button>
      </div>
    </form>
  );
};

export default AmbulanceForm;
