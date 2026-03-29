import math
from database import SessionLocal
from sqlalchemy import text

EARTH_RADIUS_KM = 6371.0
PROXIMITY_THRESHOLD_KM = 50.0


def haversine_3d(lat1, lon1, alt1, lat2, lon2, alt2):
    def to_xyz(lat, lon, alt):
        r = EARTH_RADIUS_KM + alt
        lat_r = math.radians(lat)
        lon_r = math.radians(lon)
        x = r * math.cos(lat_r) * math.cos(lon_r)
        y = r * math.cos(lat_r) * math.sin(lon_r)
        z = r * math.sin(lat_r)
        return x, y, z

    if any(v is None for v in [lat1, lon1, alt1, lat2, lon2, alt2]):
        return float('inf')

    x1, y1, z1 = to_xyz(lat1, lon1, alt1)
    x2, y2, z2 = to_xyz(lat2, lon2, alt2)

    return math.sqrt((x2-x1)**2 + (y2-y1)**2 + (z2-z1)**2)


def find_nearby_objects(target_norad_id, max_results=10):
    db = SessionLocal()
    nearby = []

    try:
        target_query = text("""
            SELECT t.lat, t.lon, t.altitude_km
            FROM tle_history t
            WHERE t.norad_id = :norad_id
            ORDER BY t.id DESC
            LIMIT 1
        """)
        result = db.execute(target_query, {"norad_id": target_norad_id})
        target = result.fetchone()

        if not target or target.lat is None:
            return []

        target_lat = target.lat
        target_lon = target.lon
        target_alt = target.altitude_km

        altitude_min = target_alt - 100
        altitude_max = target_alt + 100

        nearby_query = text("""
            SELECT s.norad_id, s.name, t.lat, t.lon, t.altitude_km
            FROM tle_history t
            JOIN satellites s ON t.norad_id = s.norad_id
            JOIN (
                SELECT norad_id, MAX(id) as max_id
                FROM tle_history
                GROUP BY norad_id
            ) latest ON t.norad_id = latest.norad_id AND t.id = latest.max_id
            WHERE t.norad_id != :target_norad_id
              AND t.lat IS NOT NULL
              AND t.altitude_km BETWEEN :alt_min AND :alt_max
        """)
        result = db.execute(nearby_query, {
            "target_norad_id": target_norad_id,
            "alt_min": altitude_min,
            "alt_max": altitude_max,
        })
        candidates = result.fetchall()

        for candidate in candidates:
            distance = haversine_3d(
                target_lat, target_lon, target_alt,
                candidate.lat, candidate.lon, candidate.altitude_km
            )
            if distance <= PROXIMITY_THRESHOLD_KM:
                nearby.append({
                    "norad_id": candidate.norad_id,
                    "name": candidate.name,
                    "distance_km": round(distance, 2),
                    "lat": candidate.lat,
                    "lon": candidate.lon,
                    "altitude_km": candidate.altitude_km,
                })

        nearby.sort(key=lambda x: x["distance_km"])
        return nearby[:max_results]

    except Exception as e:
        print(f"Proximity check error for {target_norad_id}: {e}")
        return []
    finally:
        db.close()