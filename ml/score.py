import os
import joblib
import numpy as np

BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH  = os.path.join(BASE_DIR, "models", "anomaly_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "models", "scaler.pkl")

_model  = joblib.load(MODEL_PATH)
_scaler = joblib.load(SCALER_PATH)

def score_tle_delta(delta_features: list) -> dict:
    raw    = np.array(delta_features).reshape(1, -1)
    scaled = _scaler.transform(raw)

    raw_score = float(-_model.score_samples(scaled)[0])
    score     = min(max(raw_score - 0.3, 0.0), 1.0)

    if score < 0.3:
        risk_level = "normal"
    elif score < 0.6:
        risk_level = "watch"
    else:
        risk_level = "high_risk"

    return {"score": round(score, 4), "risk_level": risk_level}