# Aegis REST API Reference

Base URL: `/api`

## Authentication
- `POST /auth/register` — Register public citizen user
- `POST /auth/login` — Authenticate and receive `accessToken` + `refreshToken`
- `POST /auth/refresh` — Rotate access and refresh tokens
- `GET /auth/me` — Fetch authenticated profile (Bearer JWT)
- `POST /auth/push-subscribe` — Store Web Push subscription

## Core Resources
- `GET /ambulances` | `POST /ambulances` (Admin) | `PUT /ambulances/:id` (Admin) | `DELETE /ambulances/:id` (Admin)
- `GET /hospitals` | `POST /hospitals` (Admin) | `PUT /hospitals/:id` (Admin) | `DELETE /hospitals/:id` (Admin)
- `GET /zones` | `POST /zones` (Admin) | `PUT /zones/:id` (Admin) | `DELETE /zones/:id` (Admin)
- `GET /roads` | `POST /roads` (Admin) | `PUT /roads/:id` (Admin) | `DELETE /roads/:id` (Admin)
- `GET /alerts` | `POST /alerts` (Admin) | `POST /alerts/broadcast` (Admin) | `DELETE /alerts/:id` (Admin)
- `GET /users` (Admin) | `PATCH /users/:id/ban` (Admin) | `PATCH /users/:id/role` (Admin)

## AI, Satellite, Evacuation & Telemetry
- `GET /satellite` | `POST /satellite/upload` (Admin, multipart `image`)
- `GET /ai/risk-score?lat=&lng=` — Heuristic 0–100 risk score + factor breakdown
- `GET /ai/nearest?lat=&lng=&type=ambulance|hospital&injuryType=` — Haversine top-3 matching
- `GET /ai/predict` — Zone disaster predictions, AI recommendations & supply/demand table
- `GET /ai/safe-locations?lat=&lng=` — Ranked safe zones
- `GET /evacuation/route?from=lat,lng&to=lat,lng` — OSRM evacuation path avoiding disrupted roads
- `GET /weather?lat=&lng=` — OpenWeatherMap current + 5-day forecast & warnings
- `GET /stats/overview` | `GET /stats/population` | `GET /stats/audit-logs` (Admin)
- `POST /incidents` | `GET /incidents` (Admin) | `PATCH /incidents/:id/assign` (Admin)
- `GET /community/missing-persons` | `POST /community/missing-persons` | `GET /community/volunteers` | `POST /community/volunteers`

## Socket.io Events
- `ambulance:update` — Emitted every 10s with live coordinates & status
- `risk:update` — Emitted every 10s with zone risk telemetry
- `hospital:capacity` — Emitted every 10s with live hospital bed snapshots
- `alert:new` — Emitted immediately on admin broadcast or citizen SOS trigger
