import React from 'react';
import { MapContainer, TileLayer, Polyline, Rectangle, Tooltip, CircleMarker, useMapEvents } from 'react-leaflet';
import ZonePolygon from './ZonePolygon';
import RoadPolyline from './RoadPolyline';
import AmbulanceMarker from './AmbulanceMarker';
import HospitalMarker from './HospitalMarker';
import HeatmapLayer from './HeatmapLayer';

const MapClickWatcher = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      if (onMapClick) onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
};

const DisasterMap = ({
  center = [19.076, 72.8777],
  zoom = 12,
  height = '60vh',
  zones = [],
  roads = [],
  ambulances = [],
  hospitals = [],
  populationPoints = [],
  satelliteImages = [],
  evacuationRoute = null,
  selectedPoint = null,
  onMapClick = null,
  layers = {
    zones: true,
    roads: true,
    ambulances: true,
    hospitals: true,
    heatmap: true,
    satellite: true,
  },
}) => {
  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-white/15 shadow-glow"
      style={{ height }}
    >
      <MapContainer center={center} zoom={zoom} className="h-full w-full z-10">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickWatcher onMapClick={onMapClick} />

        {layers.heatmap && <HeatmapLayer points={populationPoints} visible={layers.heatmap} />}

        {layers.zones && zones.map((z) => <ZonePolygon key={z._id || z.name} zone={z} />)}

        {layers.roads && roads.map((r) => <RoadPolyline key={r._id || r.name} road={r} />)}

        {layers.satellite &&
          satelliteImages.map((sat) =>
            (sat.analysis?.bboxes || []).map((box, idx) =>
              box.latLngBounds?.length === 2 ? (
                <Rectangle
                  key={`${sat._id}-${idx}`}
                  bounds={box.latLngBounds}
                  pathOptions={{ color: '#22D3EE', weight: 2, dashArray: '5,5', fillOpacity: 0.2 }}
                >
                  <Tooltip>
                    <div className="text-xs">
                      <p className="font-bold text-cyan-300">Satellite AI: {box.label}</p>
                      <p>Region: {sat.region}</p>
                      <p>Confidence: {Math.round((box.confidence || 0.9) * 100)}%</p>
                    </div>
                  </Tooltip>
                </Rectangle>
              ) : null
            )
          )}

        {layers.ambulances &&
          ambulances.map((a) => <AmbulanceMarker key={a._id || a.regNo} ambulance={a} />)}

        {layers.hospitals &&
          hospitals.map((h) => <HospitalMarker key={h._id || h.name} hospital={h} />)}

        {evacuationRoute?.coordinates?.length > 1 && (
          <Polyline
            positions={evacuationRoute.coordinates}
            pathOptions={{ color: '#22D3EE', weight: 6, opacity: 0.95 }}
          >
            <Tooltip sticky>
              Evacuation Corridor: {evacuationRoute.distanceKm} km ({evacuationRoute.durationMinutes} min)
            </Tooltip>
          </Polyline>
        )}

        {selectedPoint && (
          <CircleMarker
            center={[selectedPoint.lat, selectedPoint.lng]}
            radius={9}
            pathOptions={{ color: '#22D3EE', fillColor: '#22D3EE', fillOpacity: 0.5 }}
          >
            <Tooltip permanent direction="top">
              Target ({selectedPoint.lat.toFixed(4)}, {selectedPoint.lng.toFixed(4)})
            </Tooltip>
          </CircleMarker>
        )}
      </MapContainer>
    </div>
  );
};

export default DisasterMap;
