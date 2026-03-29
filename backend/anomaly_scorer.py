import os
import sys
import joblib
import numpy as np

def score_tle_delta(delta_features):
    try:
        # Build path to ml folder
        backend_dir = os.path.dirname(os.path.abspath(__file__))
        project_root = os.path.dirname(backend_dir)
        ml_path = os.path.join(project_root, 'ml')
        model_path = os.path.join(ml_path, 'models', 'anomaly_model.pkl')

        # Add ml to path and import score.py
        if ml_path not in sys.path:
            sys.path.insert(0, ml_path)

        # Load and run Person 2's scoring function
        if 'score' in sys.modules:
            del sys.modules['score']

        original_dir = os.getcwd()
        os.chdir(project_root)
        try:
            from score import score_tle_delta as _score
            result = _score(delta_features)
        finally:
            os.chdir(original_dir)

        return result

    except Exception as e:
        print(f"Scoring error: {e}")
        return {"score": 0.0, "risk_level": "normal"}


def score_batch(records_with_deltas):
    results = []
    for record in records_with_deltas:
        score_result = score_tle_delta(record["delta_features"])
        results.append({
            **record,
            "anomaly_score": score_result["score"],
            "risk_level": score_result["risk_level"],
        })
    return results