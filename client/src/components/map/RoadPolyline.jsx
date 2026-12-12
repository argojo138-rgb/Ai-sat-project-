import React from 'react';
import { Polyline, Popup } from 'react-leaflet';

const ROAD_COLORS = {
  blocked: '#EF4444',
  flooded: '#DC2626',
  damaged: '#F97316',
  'traffic-heavy': '#FACC15',
  clear: '#22C55E',
};

const RoadPolyline = ({ road }) => {
  if (!road?.coordinates?.length) return null;
  const color = ROAD_COLORS[road.condition] || '#22C55E';

  return (
    <Polyline
      positions={road.coordinates}
      pathOptions={{
        color,
        weight: road.condition === 'clear' ? 4 : 6,
        opacity: 0.9,
        dashArray: road.condition === 'blocked' ? '8, 6' : undefined,
      }}
    >
      <Popup>
        <div className="text-xs space-y-1">
          <p className="font-bold text-sm">{road.name}</p>
          <p>
            Condition: <span className="font-semibold uppercase">{road.condition}</span>
          </p>
          <p>Severity: {road.severity}/10</p>
          <p>Est. Clearance: {road.clearedIn}</p>
        </div>
      </Popup>
    </Polyline>
  );
};

export default RoadPolyline;
