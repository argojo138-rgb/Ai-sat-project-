import React from 'react';
import { Polygon, Tooltip } from 'react-leaflet';

const ZONE_COLORS = {
  critical: { color: '#DC2626', fillColor: '#991B1B', fillOpacity: 0.42 },
  high: { color: '#F97316', fillColor: '#EA580C', fillOpacity: 0.34 },
  warning: { color: '#F59E0B', fillColor: '#D97706', fillOpacity: 0.28 },
  safe: { color: '#22C55E', fillColor: '#16A34A', fillOpacity: 0.28 },
};

const ZonePolygon = ({ zone }) => {
  if (!zone?.polygon?.length) return null;
  const style = ZONE_COLORS[zone.type] || ZONE_COLORS.warning;

  return (
    <Polygon
      positions={zone.polygon}
      pathOptions={{
        ...style,
        weight: 2,
      }}
    >
      <Tooltip sticky>
        <div className="text-xs">
          <p className="font-bold">{zone.name}</p>
          <p>Type: {zone.type.toUpperCase()} | Risk: {zone.riskScore}/100</p>
          <p>Population: {(zone.population || 0).toLocaleString()}</p>
        </div>
      </Tooltip>
    </Polygon>
  );
};

export default ZonePolygon;
