from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db, Satellite, TleHistory, SessionLocal
from scheduler import start_scheduler
from proximity import find_nearby_objects

app = FastAPI(title="AnomalyOrbit API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "AnomalyOrbit API is running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/satellites")
def get_satellites(db: Session = Depends(get_db)):
    try:
        query = text("""
            SELECT 
                s.norad_id,
                s.name,
                s.country,
                t.lat,
                t.lon,
                t.altitude_km,
                t.anomaly_score,
                t.risk_level,
                t.epoch,
                t.mean_motion,
                t.inclination,
                t.eccentricity,
                t.raan
            FROM satellites s
            JOIN tle_history t ON s.norad_id = t.norad_id
            JOIN (
                SELECT norad_id, MAX(id) as max_id
                FROM tle_history
                GROUP BY norad_id
            ) latest ON t.norad_id = latest.norad_id AND t.id = latest.max_id
            WHERE t.lat IS NOT NULL
            ORDER BY t.anomaly_score DESC
        """)

        rows = db.execute(query).fetchall()

        return [{
            "norad_id": r.norad_id,
            "name": r.name,
            "country": r.country,
            "lat": r.lat,
            "lon": r.lon,
            "altitude_km": r.altitude_km,
            "anomaly_score": r.anomaly_score or 0.0,
            "risk_level": r.risk_level or "normal",
            "epoch": r.epoch.isoformat() if r.epoch else None,
            "mean_motion": r.mean_motion,
            "inclination": r.inclination,
            "eccentricity": r.eccentricity,
            "raan": r.raan,
        } for r in rows]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/alerts")
def get_alerts(db: Session = Depends(get_db)):
    try:
        query = text("""
            SELECT 
                s.norad_id,
                s.name,
                s.country,
                t.lat,
                t.lon,
                t.altitude_km,
                t.anomaly_score,
                t.risk_level,
                t.epoch
            FROM satellites s
            JOIN tle_history t ON s.norad_id = t.norad_id
            JOIN (
                SELECT norad_id, MAX(id) as max_id
                FROM tle_history
                GROUP BY norad_id
            ) latest ON t.norad_id = latest.norad_id AND t.id = latest.max_id
            WHERE t.risk_level = 'high_risk'
            ORDER BY t.anomaly_score DESC
        """)

        rows = db.execute(query).fetchall()

        return [{
            "norad_id": r.norad_id,
            "name": r.name,
            "country": r.country,
            "lat": r.lat,
            "lon": r.lon,
            "altitude_km": r.altitude_km,
            "anomaly_score": r.anomaly_score or 0.0,
            "risk_level": r.risk_level,
            "epoch": r.epoch.isoformat() if r.epoch else None,
        } for r in rows]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/satellites/{norad_id}/history")
def get_satellite_history(norad_id: str, db: Session = Depends(get_db)):
    try:
        satellite = db.query(Satellite).filter(
            Satellite.norad_id == norad_id
        ).first()

        if not satellite:
            raise HTTPException(
                status_code=404,
                detail=f"Satellite {norad_id} not found"
            )

        records = db.query(TleHistory).filter(
            TleHistory.norad_id == norad_id
        ).order_by(TleHistory.epoch.asc()).all()

        history = [{
            "epoch": r.epoch.isoformat() if r.epoch else None,
            "lat": r.lat,
            "lon": r.lon,
            "altitude_km": r.altitude_km,
            "mean_motion": r.mean_motion,
            "inclination": r.inclination,
            "eccentricity": r.eccentricity,
            "raan": r.raan,
            "anomaly_score": r.anomaly_score or 0.0,
            "risk_level": r.risk_level or "normal",
        } for r in records]

        return {
            "satellite": {
                "norad_id": satellite.norad_id,
                "name": satellite.name,
                "country": satellite.country,
                "launch_date": satellite.launch_date.isoformat() if satellite.launch_date else None,
            },
            "history": history,
            "total_records": len(history),
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.on_event("startup")
async def startup_event():
    start_scheduler()
    print("AnomalyOrbit API started. Scheduler is running.")

@app.get("/api/satellites/{norad_id}")
def get_satellite(norad_id: str, db: Session = Depends(get_db)):
    try:
        satellite = db.query(Satellite).filter(
            Satellite.norad_id == norad_id
        ).first()

        if not satellite:
            raise HTTPException(status_code=404, detail=f"Satellite {norad_id} not found")

        latest_tle = (
            db.query(TleHistory)
            .filter(TleHistory.norad_id == norad_id)
            .order_by(TleHistory.id.desc())
            .first()
        )

        return {
            "norad_id": satellite.norad_id,
            "name": satellite.name,
            "country": satellite.country,
            "launch_date": satellite.launch_date.isoformat() if satellite.launch_date else None,
            "lat": latest_tle.lat if latest_tle else None,
            "lon": latest_tle.lon if latest_tle else None,
            "altitude_km": latest_tle.altitude_km if latest_tle else None,
            "anomaly_score": latest_tle.anomaly_score if latest_tle else 0.0,
            "risk_level": latest_tle.risk_level if latest_tle else "normal",
            "nearest_objects": find_nearby_objects(norad_id),
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))