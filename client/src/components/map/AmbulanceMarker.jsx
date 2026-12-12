import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const getAmbulanceIcon = (status) => {
  const color =
    status === 'Available' ? '#22C55E' : status === 'On Mission' ? '#22D3EE' : '#94A3B8';

  return L.divIcon({
    className: 'aegis-amb-icon',
    html: `<div style="background:${color};width:18px;height:18px;border-radius:9999px;border:2px solid #0B1220;box-shadow:0 0 12px ${color};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#0B1220;">A</div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
};

const AmbulanceMarker = ({ ambulance }) => {
  if (!ambulance?.location?.lat || !ambulance?.location?.lng) return null;

  return (
    <Marker
      position={[ambulance.location.lat, ambulance.location.lng]}
      icon={getAmbulanceIcon(ambulance.status)}
    >
      <Popup>
        <div className="text-xs space-y-1 min-w-[160px]">
          <p className="font-bold text-sm text-cyan-300">{ambulance.name}</p>
          <p>Reg: {ambulance.regNo}</p>
          <p>Type: {ambulance.type} | Cap: {ambulance.capacity}</p>
          <p>Status: <strong>{ambulance.status}</strong></p>
          <p>Area: {ambulance.location.area}</p>
          <p>Fuel: {ambulance.fuel}%</p>
        </div>
      </Popup>
    </Marker>
  );
};

export default AmbulanceMarker;
