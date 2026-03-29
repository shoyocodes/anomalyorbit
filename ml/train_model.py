import os
import numpy as np
import joblib
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from feature_extraction import load_and_sort_tles, extract_features, get_epochs

TRAIN_FILES = [
    "ml/data/sj21_tles.csv",
    "ml/data/iss_tles.csv",
    "ml/data/gps_iif3_tles.csv",
    "ml/data/sentinel3a_tles.csv",
]

all_raw_chunks = []

for filepath in TRAIN_FILES:
    filename = os.path.basename(filepath)
    print(f"\nLoading {filename}...")

    df     = load_and_sort_tles(filepath)
    feats  = extract_features(df)
    epochs = get_epochs(df)

    mask  = epochs < "2021-12-01"
    chunk = feats[mask]

    print(f"  Total rows    : {len(df)}")
    print(f"  Training rows : {len(chunk)}")

    if len(chunk) >= 10:
        all_raw_chunks.append(chunk)
        print(f"  Status        : ADDED")
    else:
        print(f"  Status        : SKIPPED")

train_raw = np.vstack(all_raw_chunks)
print(f"\nTotal combined training rows: {len(train_raw)}")

scaler       = StandardScaler()
train_scaled = scaler.fit_transform(train_raw)
joblib.dump(scaler, "ml/models/scaler.pkl")
print("Scaler saved.")

model = IsolationForest(contamination=0.05, random_state=42)
model.fit(train_scaled)
joblib.dump(model, "ml/models/anomaly_model.pkl")
print("Model saved.") 