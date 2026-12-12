import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const getHospitalIcon = (status) => {
  const bg = status === 'Full' ? '#EF4444' : status === 'Emergency Only' ? '#F59E0B' : '#3B82F6';
  return L.divIcon({
    className: 'aegis-hosp-icon',
    html: `<div style="background:${bg};width:22px;height:22px;border-radius:6px;border:2px solid #fff;box-shadow:0 0 10px rgba(59,130,246,0.7);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;">H</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
};

const HospitalMarker = ({ hospital }) => {
  if (!hospital?.location?.lat || !hospital?.location?.lng) return null;

  return (
    <Marker
      position={[hospital.location.lat, hospital.location.lng]}
      icon={getHospitalIcon(hospital.status)}
    >
      <Popup>
        <div className="text-xs space-y-1 min-w-[180px]">
          <p className="font-bold text-sm text-blue-300">{hospital.name}</p>
          <p>{hospital.address}</p>
          <p>Status: <strong>{hospital.status}</strong></p>
          <p>
            Beds: {hospital.beds?.available}/{hospital.beds?.total} | ICU: {hospital.beds?.icu}
          </p>
          <p>Oxygen Units: {hospital.oxygen} | Blood Bank: {hospital.bloodBank?.status}</p>
          <p>Contact: {hospital.contact}</p>
        </div>
      </Popup>
    </Marker>
  );
};

export default HospitalMarker;
