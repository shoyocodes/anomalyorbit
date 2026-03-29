from sgp4.api import Satrec, jday
from datetime import datetime, timezone
import math

def tle_to_position(line1: str, line2: str) -> dict:
    try:
        satellite = Satrec.twoline2rv(line1, line2)
        now = datetime.now(timezone.utc)
        jd, fr = jday(now.year, now.month, now.day,
                      now.hour, now.minute, now.second)
        e, r, v = satellite.sgp4(jd, fr)
        if e != 0:
            return {"lat": None, "lon": None, "altitude_km": None}
        lat, lon, alt = eci_to_geodetic(r, now)
        return {
            "lat": round(lat, 4),
            "lon": round(lon, 4),
            "altitude_km": round(alt, 2)
        }
    except Exception:
        return {"lat": None, "lon": None, "altitude_km": None}

def eci_to_geodetic(r, dt):
    x, y, z = r[0], r[1], r[2]
    gmst = _calculate_gmst(dt)
    lon_rad = math.atan2(y, x) - gmst
    while lon_rad > math.pi:
        lon_rad -= 2 * math.pi
    while lon_rad < -math.pi:
        lon_rad += 2 * math.pi
    r_mag = math.sqrt(x**2 + y**2 + z**2)
    lat_rad = math.asin(z / r_mag)
    altitude_km = r_mag - 6378.137
    return math.degrees(lat_rad), math.degrees(lon_rad), altitude_km


def _calculate_gmst(dt):
    jd, fr = jday(dt.year, dt.month, dt.day,
                  dt.hour, dt.minute, dt.second)
    T = (jd + fr - 2451545.0) / 36525.0
    gmst_sec = (67310.54841 + (876600 * 3600 + 8640184.812866) * T
                + 0.093104 * T**2 - 6.2e-6 * T**3)
    return math.radians(gmst_sec / 240.0) % (2 * math.pi)