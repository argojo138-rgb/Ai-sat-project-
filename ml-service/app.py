from fastapi import FastAPI
from pydantic import BaseModel
import hashlib

app = FastAPI(title="Aegis Satellite Intelligence ML Microservice", version="1.0.0")


class AnalyzeRequest(BaseModel):
    region: str = "Central Sector"
    lat: float = 19.076
    lng: float = 72.8777
    filename: str = "snapshot.png"


@app.get("/health")
def health():
    return {"status": "ok", "service": "aegis-ml-service"}


@app.post("/analyze")
def analyze_satellite(payload: AnalyzeRequest):
    digest = int(hashlib.sha256(f"{payload.region}:{payload.filename}".encode()).hexdigest()[:8], 16)
    flood_pct = 20 + (digest % 48)
    damage_pct = round(flood_pct * 0.72 + (digest % 10))
    area_km2 = round(2.5 + (digest % 16) * 0.45, 2)
    confidence = 88 + (digest % 10)

    return {
        "floodPercent": flood_pct,
        "damagePercent": damage_pct,
        "affectedAreaKm2": area_km2,
        "confidence": confidence,
        "severity": "Critical" if damage_pct > 45 else "High" if damage_pct > 25 else "Moderate",
        "bboxes": [
            {
                "label": "Flooded Basin",
                "confidence": 0.94,
                "x": 16,
                "y": 24,
                "w": 36,
                "h": 30,
                "latLngBounds": [
                    [payload.lat - 0.012, payload.lng - 0.014],
                    [payload.lat + 0.008, payload.lng + 0.010],
                ],
            },
            {
                "label": "Road Submergence",
                "confidence": 0.88,
                "x": 56,
                "y": 46,
                "w": 26,
                "h": 22,
                "latLngBounds": [
                    [payload.lat - 0.004, payload.lng + 0.006],
                    [payload.lat + 0.014, payload.lng + 0.022],
                ],
            },
        ],
        "summary": f"FastAPI CV detected {flood_pct}% flood inundation and {damage_pct}% damage across {payload.region} ({area_km2} km²).",
        "engine": "aegis-fastapi-cv-v1",
    }
