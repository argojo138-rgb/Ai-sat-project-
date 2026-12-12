import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

const HeatmapLayer = ({ points = [], visible = true }) => {
  const map = useMap();

  useEffect(() => {
    if (!visible || !points.length || !L.heatLayer) return;

    const heatPoints = points.map((p) => [
      p.location?.lat ?? p[0],
      p.location?.lng ?? p[1],
      p.density ?? p[2] ?? 0.6,
    ]);

    const layer = L.heatLayer(heatPoints, {
      radius: 28,
      blur: 20,
      maxZoom: 15,
      gradient: {
        0.2: '#22C55E',
        0.5: '#F59E0B',
        0.85: '#EF4444',
      },
    }).addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, points, visible]);

  return null;
};

export default HeatmapLayer;
