from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from datetime import datetime
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("scheduler")

def compute_delta_features(current, previous):
    def safe_delta(a, b):
        if a is None or b is None:
            return 0.0
        return float(a) - float(b)

    delta_raan = safe_delta(current.raan, previous.raan)
    if delta_raan > 180:
        delta_raan -= 360
    if delta_raan < -180:
        delta_raan += 360

    return [
        safe_delta(current.mean_motion, previous.mean_motion),
        safe_delta(current.inclination, previous.inclination),
        safe_delta(current.eccentricity, previous.eccentricity),
        delta_raan,
    ]
def try_score(delta_features):
    import os
    model_path = os.path.join(os.path.dirname(__file__), "..", "ml", "models", "anomaly_model.pkl")
    
    if not os.path.exists(model_path):
        return None

    try:
        from anomaly_scorer import score_tle_delta
        return score_tle_delta(delta_features)
    except Exception as e:
        logger.error(f"Scoring error: {e}")
        return None

def compute_and_store_deltas():
    from database import SessionLocal, TleHistory
    from sqlalchemy import text

    logger.info("Computing delta features...")
    db = SessionLocal()

    try:
        query = text("""
            SELECT norad_id FROM tle_history
            GROUP BY norad_id
            HAVING COUNT(*) >= 2
        """)
        result = db.execute(query)
        norad_ids = [row.norad_id for row in result.fetchall()]

        scored_count = 0
        for norad_id in norad_ids:
            recent = (
                db.query(TleHistory)
                .filter(TleHistory.norad_id == norad_id)
                .order_by(TleHistory.id.desc())
                .limit(2)
                .all()
            )

            if len(recent) < 2:
                continue

            current = recent[0]
            previous = recent[1]

            if current.anomaly_score and current.anomaly_score > 0:
                continue

            delta_features = compute_delta_features(current, previous)
            score_result = try_score(delta_features)

            if score_result:
                current.anomaly_score = score_result["score"]
                current.risk_level = score_result["risk_level"]
                scored_count += 1

        db.commit()
        logger.info(f"Delta computation complete. Scored {scored_count} records.")

    except Exception as e:
        logger.error(f"Error in compute_and_store_deltas: {e}")
    finally:
        db.close()

def scheduled_fetch_job():
    logger.info("Scheduled TLE fetch starting...")
    try:
        from fetch_tles import run_fetch
        count = run_fetch()
        logger.info(f"Scheduled fetch complete: {count} records")
        compute_and_store_deltas()
    except Exception as e:
        logger.error(f"Scheduled fetch failed: {e}")


def start_scheduler():
    scheduler = BackgroundScheduler()

    scheduler.add_job(
        scheduled_fetch_job,
        trigger=IntervalTrigger(hours=4),
        id="tle_fetch",
        name="TLE Fetch Every 4 Hours",
        replace_existing=True,
    )

    scheduler.start()
    logger.info("Scheduler started. TLE fetch will run every 4 hours.")

    return scheduler