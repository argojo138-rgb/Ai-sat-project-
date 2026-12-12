import React, { createContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getSocket } from '../services/socketService';
import api from '../services/api';

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [liveAmbulances, setLiveAmbulances] = useState([]);
  const [liveRisks, setLiveRisks] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [liveIncidents, setLiveIncidents] = useState([]);
  const [liveHospitals, setLiveHospitals] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api
      .get('/alerts')
      .then((res) => {
        const list = res.data?.data || [];
        setLiveAlerts(list);
        setUnreadCount(list.length);
      })
      .catch(() => {});

    const sock = getSocket();
    setSocket(sock);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onAmbulanceUpdate = (data) => {
      if (Array.isArray(data)) {
        setLiveAmbulances((prev) => {
          const map = new Map(prev.map((a) => [a._id, a]));
          data.forEach((u) => map.set(u._id, { ...map.get(u._id), ...u }));
          return Array.from(map.values());
        });
      }
    };

    const onRiskUpdate = (data) => {
      if (Array.isArray(data)) setLiveRisks(data);
    };

    const onNewAlert = (alert) => {
      setLiveAlerts((prev) => {
        if (prev.some((a) => a._id && a._id === alert._id)) return prev;
        return [alert, ...prev.slice(0, 49)];
      });
      setUnreadCount((c) => c + 1);
      toast.error(`${alert.severity?.toUpperCase() || 'ALERT'}: ${alert.title}`, {
        duration: 6000,
      });
    };

    const onIncidentCreated = (incident) => {
      if (!incident?._id) return;
      setLiveIncidents((prev) => {
        if (prev.some((i) => i._id === incident._id)) return prev;
        return [incident, ...prev.slice(0, 49)];
      });
      toast(`New Incident [${incident.trackingCode}]: ${incident.category || incident.type}`, {
        icon: '🚨',
        duration: 5000,
      });
    };

    const onIncidentUpdated = (incident) => {
      if (!incident?._id) return;
      setLiveIncidents((prev) =>
        prev.map((i) => (i._id === incident._id ? incident : i))
      );
    };

    const onHospitalChange = (hospitals) => {
      if (Array.isArray(hospitals)) {
        setLiveHospitals((prev) => {
          const map = new Map(prev.map((h) => [h._id, h]));
          hospitals.forEach((u) => map.set(u._id, { ...map.get(u._id), ...u }));
          return Array.from(map.values());
        });
      }
    };

    sock.on('connect', onConnect);
    sock.on('disconnect', onDisconnect);
    sock.on('ambulance:update', onAmbulanceUpdate);
    sock.on('vehicle:location_update', onAmbulanceUpdate);
    sock.on('risk:update', onRiskUpdate);
    sock.on('alert:new', onNewAlert);
    sock.on('alert:broadcast', onNewAlert);
    sock.on('incident:created', onIncidentCreated);
    sock.on('incident:updated', onIncidentUpdated);
    sock.on('hospital:capacity', onHospitalChange);
    sock.on('hospital:capacity_change', onHospitalChange);

    return () => {
      sock.off('connect', onConnect);
      sock.off('disconnect', onDisconnect);
      sock.off('ambulance:update', onAmbulanceUpdate);
      sock.off('vehicle:location_update', onAmbulanceUpdate);
      sock.off('risk:update', onRiskUpdate);
      sock.off('alert:new', onNewAlert);
      sock.off('alert:broadcast', onNewAlert);
      sock.off('incident:created', onIncidentCreated);
      sock.off('incident:updated', onIncidentUpdated);
      sock.off('hospital:capacity', onHospitalChange);
      sock.off('hospital:capacity_change', onHospitalChange);
    };
  }, []);

  const markAllRead = () => setUnreadCount(0);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        liveAmbulances,
        liveRisks,
        liveAlerts,
        liveIncidents,
        liveHospitals,
        unreadCount,
        markAllRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
