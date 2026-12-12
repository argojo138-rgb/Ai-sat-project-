# Aegis – AI Disaster Response & Satellite Intelligence Platform

A production-ready full-stack emergency operations platform enabling governments, NGOs, and citizens to monitor disasters, compute heuristic AI risk scores, track ambulances in real time, coordinate hospital capacity, analyze satellite imagery, and plan OSRM evacuation routes.

## Core Architecture

- **Frontend (`/client`)**: React 18, Vite, Tailwind CSS, React Router, Axios, Framer Motion, Recharts, Leaflet + React-Leaflet + Leaflet.heat, Socket.io-client, i18next (EN/Hindi), jsPDF, PWA Service Worker.
- **Backend (`/server`)**: Node.js, Express.js (MVC), MongoDB + Mongoose, JWT (access + refresh tokens), bcrypt, Multer + Cloudinary (with local `/uploads` fallback), Socket.io, OpenWeatherMap API, OSRM Routing API, Web Push + Nodemailer.
- **Optional ML Service (`/ml-service`)**: Python FastAPI satellite damage & flood detection endpoint.

## Quick Start

1. Copy `.env.example` or update `server/.env` and `client/.env` with your MongoDB URI and optional API keys.
2. Install dependencies:
   ```bash
   npm install
   npm run install:all
   ```
3. Seed sample emergency grid data (20 ambulances, 10 hospitals, 15 zones, 30 roads, 50 population points):
   ```bash
   npm run seed
   ```
4. Run both backend and frontend concurrently:
   ```bash
   npm run dev
   ```

## Demo Credentials (Seeded)

- **Admin Command**: `admin@aegis.gov` / `Password@123`
- **Public Citizen**: `citizen@aegis.org` / `Password@123`

## Deployment

- **Frontend (Vercel)**: `client/vercel.json` is preconfigured for SPA routing. Set `VITE_API_URL` and `VITE_SOCKET_URL`.
- **Backend (Render)**: `render.yaml` is preconfigured for the `server/` directory.
