import os
import requests
import pandas as pd
from datetime import datetime, timezone
from dotenv import load_dotenv
from database import SessionLocal, Satellite, TleHistory
from sgp4_utils import tle_to_position

load_dotenv()

SPACETRACK_LOGIN = "https://www.space-track.org/ajaxauth/login"
SPACETRACK_TLE_URL = "https://www.space-track.org/basicspacedata/query/class/gp/decay_date/null-val/epoch/>now-30/orderby/norad_cat_id/format/tle"
SPACETRACK_CATALOG_URL = "https://www.space-track.org/basicspacedata/query/class/satcat/current/Y/orderby/norad_cat_id/format/csv"

def login_to_spacetrack():
    username = os.environ.get("SPACETRACK_USER")
    password = os.environ.get("SPACETRACK_PASS")

    session = requests.Session()
    response = session.post(SPACETRACK_LOGIN,
                            data={"identity": username, "password": password})

    if response.status_code != 200:
        raise Exception(f"Login failed: {response.status_code}")

    print("Login successful.")
    return session

def fetch_satellite_catalog(session):
    print("Downloading satellite catalog...")
    response = session.get(SPACETRACK_CATALOG_URL)
    if response.status_code != 200:
        print(f"Warning: Could not fetch catalog. Status: {response.status_code}")
        return {}

    from io import StringIO
    df = pd.read_csv(StringIO(response.text))

    catalog = {}
    for _, row in df.iterrows():
        nid = str(row.get("NORAD_CAT_ID", "")).strip()
        if nid:
            catalog[nid] = {
                "name": str(row.get("SATNAME", "UNKNOWN")).strip(),
                "country": str(row.get("COUNTRY", "UNKNOWN")).strip(),
                "launch_date": row.get("LAUNCH", None),
            }

    print(f"Catalog loaded: {len(catalog)} satellites")
    return catalog

def parse_tle_epoch(epoch_str):
    try:
        yr2 = int(epoch_str[:2])
        year = 2000 + yr2 if yr2 < 57 else 1900 + yr2
        doy = float(epoch_str[2:])
        day_int = int(doy)
        frac = doy - day_int
        from datetime import date, timedelta
        d = date(year, 1, 1) + timedelta(days=day_int - 1)
        h = int(frac * 24)
        m = int((frac * 24 - h) * 60)
        s = int(((frac * 24 - h) * 60 - m) * 60)
        return datetime(d.year, d.month, d.day, h, m, s, tzinfo=timezone.utc)
    except Exception:
        return datetime.utcnow().replace(tzinfo=timezone.utc)
    
def upsert_satellite(db, norad_id, catalog):
    if db.query(Satellite).filter(Satellite.norad_id == norad_id).first():
        return

    info = catalog.get(norad_id, {})
    launch_date = None
    if info.get("launch_date"):
        try:
            launch_date = datetime.strptime(str(info["launch_date"]), "%Y-%m-%d").date()
        except Exception:
            pass

    db.add(Satellite(
        norad_id=norad_id,
        name=info.get("name", "UNKNOWN"),
        country=info.get("country", "UNKNOWN"),
        launch_date=launch_date,
    ))

def parse_tle_block(tle_text):
    lines = [l.strip() for l in tle_text.strip().split("\n") if l.strip()]
    satellites = []
    i = 0
    while i + 2 < len(lines):
        name = lines[i]
        line1 = lines[i + 1]
        line2 = lines[i + 2]
        if line1.startswith("1 ") and line2.startswith("2 "):
            try:
                norad_id = line1[2:7].strip()
                inclination = float(line2[8:16].strip())
                raan = float(line2[17:25].strip())
                eccentricity = float("0." + line2[26:33].strip())
                mean_motion = float(line2[52:63].strip())
                epoch = parse_tle_epoch(line1[18:32].strip())
                satellites.append({
                    "norad_id": norad_id,
                    "name": name.strip(),
                    "line1": line1,
                    "line2": line2,
                    "epoch": epoch,
                    "mean_motion": mean_motion,
                    "inclination": inclination,
                    "eccentricity": eccentricity,
                    "raan": raan,
                })
            except (ValueError, IndexError):
                pass
        i += 3
    return satellites

def run_fetch():
    print("\n" + "="*50)
    print(f"TLE Fetch started at {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC")
    print("="*50)

    session = login_to_spacetrack()
    catalog = fetch_satellite_catalog(session)

    print("Downloading TLE data (this may take 30-60 seconds)...")
    response = session.get(SPACETRACK_TLE_URL)

    if response.status_code != 200:
        raise Exception(f"TLE download failed: {response.status_code}")

    satellites = parse_tle_block(response.text)
    print(f"Parsed {len(satellites)} satellites")

    db = SessionLocal()
    stored, errors = 0, 0

    try:
        for sat in satellites:
            try:
                upsert_satellite(db, sat["norad_id"], catalog)
                pos = tle_to_position(sat["line1"], sat["line2"])
                db.add(TleHistory(
                    norad_id=sat["norad_id"],
                    epoch=sat["epoch"],
                    line1=sat["line1"],
                    line2=sat["line2"],
                    mean_motion=sat["mean_motion"],
                    inclination=sat["inclination"],
                    eccentricity=sat["eccentricity"],
                    raan=sat["raan"],
                    lat=pos.get("lat"),
                    lon=pos.get("lon"),
                    altitude_km=pos.get("altitude_km"),
                    anomaly_score=0.0,
                    risk_level="normal",
                ))
                stored += 1
                if stored % 500 == 0:
                    db.commit()
                    print(f"  Stored {stored} records so far...")
            except Exception as e:
                errors += 1
        db.commit()
    finally:
        db.close()

    print(f"\nFetch complete: {stored} stored, {errors} errors")
    print("="*50)
    return stored


if __name__ == "__main__":
    run_fetch()
