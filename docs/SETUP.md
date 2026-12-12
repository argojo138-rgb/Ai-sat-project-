# Setup & Verification Guide

## Prerequisites
- Node.js 18+ (verified on v24.19.0)
- MongoDB 6+ running locally (`mongodb://127.0.0.1:27017/aegis_disaster`) or MongoDB Atlas URI
- Optional: Python 3.10+ for `ml-service`

## Step-by-Step Setup
1. Install root, server, and client dependencies:
   ```bash
   npm install
   npm run install:all
   ```
2. Configure `server/.env` (pre-populated for local dev). Add `OPENWEATHER_API_KEY`, `CLOUDINARY_*`, `VAPID_*`, or `SMTP_*` keys if available. Without them, Aegis gracefully uses built-in local upload storage and deterministic telemetry fallbacks.
3. Seed the database:
   ```bash
   npm run seed
   ```
4. Launch dev servers:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`

## Optional Python FastAPI ML Service
```bash
cd ml-service
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```
