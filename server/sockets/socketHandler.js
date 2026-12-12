const Ambulance = require('../models/Ambulance');
const Zone = require('../models/Zone');
const Hospital = require('../models/Hospital');
const logger = require('../utils/logger');

let intervalId = null;

const initSocket = (io) => {
  io.on('connection', (socket) => {
    logger.info(`Socket client connected: ${socket.id}`);

    socket.on('join:sector', (sector) => {
      socket.join(`sector:${sector}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket client disconnected: ${socket.id}`);
    });
  });

  if (intervalId) clearInterval(intervalId);

  // Real-time telemetry loop every 10s
  intervalId = setInterval(async () => {
    try {
      const ambulances = await Ambulance.find({
        status: { $in: ['On Mission', 'Available', 'Dispatched', 'On-Scene', 'Transporting', 'Idle'] },
      });
      const updatedAmbulances = [];

      for (const amb of ambulances) {
        if (
          ['On Mission', 'Dispatched', 'Transporting'].includes(amb.status) ||
          Math.random() < 0.45
        ) {
          const deltaLat = (Math.random() - 0.5) * 0.0022;
          const deltaLng = (Math.random() - 0.5) * 0.0022;
          amb.location.lat = Number((amb.location.lat + deltaLat).toFixed(5));
          amb.location.lng = Number((amb.location.lng + deltaLng).toFixed(5));
          amb.heading = Math.round((Math.atan2(deltaLng, deltaLat) * 180) / Math.PI + 360) % 360;
          await amb.save();
        }
        updatedAmbulances.push({
          _id: amb._id,
          name: amb.name,
          regNo: amb.regNo,
          status: amb.status,
          type: amb.type,
          agency: amb.agency,
          location: amb.location,
          heading: amb.heading,
          fuel: amb.fuel,
        });
      }

      if (updatedAmbulances.length) {
        io.emit('ambulance:update', updatedAmbulances);
        io.emit('vehicle:location_update', updatedAmbulances);
      }

      // Emit subtle risk telemetry fluctuations
      const zones = await Zone.find();
      const riskUpdates = zones.map((z) => {
        const shift = Math.round((Math.random() - 0.48) * 2);
        const nextScore = Math.max(8, Math.min(98, z.riskScore + shift));
        return {
          _id: z._id,
          name: z.name,
          type: z.type,
          riskScore: nextScore,
        };
      });
      if (riskUpdates.length) {
        io.emit('risk:update', riskUpdates);
      }

      // Emit hospital capacity snapshots
      const hospitals = await Hospital.find().select('name beds status erStatus traumaLevel');
      if (hospitals.length) {
        io.emit('hospital:capacity', hospitals);
        io.emit('hospital:capacity_change', hospitals);
      }
    } catch (err) {
      logger.warn(`Socket telemetry tick error: ${err.message}`);
    }
  }, 10000);
};

module.exports = { initSocket };
