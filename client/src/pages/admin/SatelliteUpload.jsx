import React, { useEffect, useState } from 'react';
import { Satellite, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

const SatelliteUpload = () => {
  const [images, setImages] = useState([]);
  const [region, setRegion] = useState('Kurla Mithi Flood Basin');
  const [lat, setLat] = useState(19.072);
  const [lng, setLng] = useState(72.882);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const loadImages = async () => {
    const { data } = await api.get('/satellite');
    setImages(data.data || []);
  };

  useEffect(() => {
    loadImages();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('region', region);
      fd.append('lat', String(lat));
      fd.append('lng', String(lng));
      if (file) fd.append('image', file);
      await api.post('/satellite/upload', fd);
      toast.success('Satellite imagery analyzed & overlaid on tactical map');
      setFile(null);
      setPreview('');
      loadImages();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Satellite className="h-5 w-5 text-cyan-400" /> AI Satellite Flood & Damage Intelligence
        </h1>
        <p className="text-xs text-slate-400">
          Upload aerial/satellite imagery to detect flooded sectors, structural damage %, and generate bounding box map overlays
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card glow>
          <form onSubmit={handleUpload} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Target Region</label>
              <input
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Center Lat</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Center Lng</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Satellite Snapshot</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setFile(f);
                    setPreview(URL.createObjectURL(f));
                  }
                }}
                className="text-xs text-slate-300"
              />
              {preview && (
                <img src={preview} alt="Preview" className="mt-3 h-36 w-full rounded-xl object-cover border border-white/15" />
              )}
            </div>
            <Button type="submit" disabled={uploading} className="w-full">
              <UploadCloud className="h-4 w-4" />
              {uploading ? 'Running Vision AI...' : 'Upload & Run AI Analysis'}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {images.map((img) => (
            <Card key={img._id} glow className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-white/10">
                <img src={img.imageUrl} alt={img.region} className="h-44 w-full object-cover" />
                {(img.analysis?.bboxes || []).map((box, i) => (
                  <div
                    key={i}
                    style={{
                      left: `${box.x}%`,
                      top: `${box.y}%`,
                      width: `${box.w}%`,
                      height: `${box.h}%`,
                    }}
                    className="absolute border-2 border-cyan-400 bg-cyan-400/15"
                  >
                    <span className="bg-cyan-400 text-slate-950 text-[9px] font-bold px-1">
                      {box.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">{img.region}</h4>
                <Badge tone={img.analysis?.severity === 'Critical' ? 'critical' : 'high'}>
                  {img.analysis?.severity}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="text-cyan-300 font-bold">{img.analysis?.floodPercent}%</p>
                  <p className="text-[10px] text-slate-400">Flooded</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="text-red-400 font-bold">{img.analysis?.damagePercent}%</p>
                  <p className="text-[10px] text-slate-400">Damage</p>
                </div>
                <div className="rounded-lg bg-white/5 p-2">
                  <p className="text-emerald-400 font-bold">{img.analysis?.confidence}%</p>
                  <p className="text-[10px] text-slate-400">Confidence</p>
                </div>
              </div>
              <p className="text-xs text-slate-300">{img.analysis?.summary}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SatelliteUpload;
