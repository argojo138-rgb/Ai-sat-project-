require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { initSocket } = require('./sockets/socketHandler');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const logger = require('./utils/logger');

const authRoutes = require('./routes/authRoutes');
const ambulanceRoutes = require('./routes/ambulanceRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const zoneRoutes = require('./routes/zoneRoutes');
const roadRoutes = require('./routes/roadRoutes');
const alertRoutes = require('./routes/alertRoutes');
const satelliteRoutes = require('./routes/satelliteRoutes');
const aiRoutes = require('./routes/aiRoutes');
const evacuationRoutes = require('./routes/evacuationRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const statsRoutes = require('./routes/statsRoutes');
const userRoutes = require('./routes/userRoutes');
const communityRoutes = require('./routes/communityRoutes');
const accidentRoutes = require('./routes/accidentRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const v1Routes = require('./routes/v1Routes');

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new Server(server, {
  cors: {
    origin: [allowedOrigin, 'http://localhost:5173', 'http://localhost:4173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

app.set('io', io);

// Security & Core Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: [allowedOrigin, 'http://localhost:5173', 'http://localhost:4173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Static uploads fallback
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'RESCUE360 AI Disaster & Emergency Response API',
    timestamp: new Date().toISOString(),
  });
});

// API Routes (/api + /api/v1 compatibility)
app.use('/api/auth', authRoutes);
app.use('/api/ambulances', ambulanceRoutes);
app.use('/api/vehicles', ambulanceRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/roads', roadRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/satellite', satelliteRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/evacuation', evacuationRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/accidents', accidentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/v1', v1Routes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    initSocket(io);
    server.listen(PORT, () => {
      logger.info(`Aegis Command Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

startServer();
