import json
import os
import numpy as np
import joblib
from feature_extraction import load_and_sort_tles, extract_features, get_epochs

df       = load_and_sort_tles("ml/data/sj21_tles.csv")
features = extract_features(df)
epochs   = get_epochs(df)

model  = joblib.load("ml/models/anomaly_model.pkl")
scaler = joblib.load("ml/models/scaler.pkl")

scaled = scaler.transform(features)
raw    = -model.score_samples(scaled)
scores = (raw - raw.min()) / (raw.max() - raw.min())

output = []
for epoch, score in zip(epochs, scores):
    output.append({
        "date":  epoch.strftime("%Y-%m-%d"),
        "score": round(float(score), 4)
    })

os.makedirs("demo", exist_ok=True)

with open("demo/sj21_scores.json", "w") as f:
    json.dump(output, f, indent=2)

print(f"Generated {len(output)} entries")
print(f"Max score: {max(e['score'] for e in output):.4f}  (want above 0.6)")
print(f"Saved to demo/sj21_scores.json") 