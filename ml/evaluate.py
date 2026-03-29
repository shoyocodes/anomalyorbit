import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
from feature_extraction import load_and_sort_tles, extract_features, get_epochs

df       = load_and_sort_tles("ml/data/sj21_tles.csv")
features = extract_features(df)
epochs   = get_epochs(df)

model  = joblib.load("ml/models/anomaly_model.pkl")
scaler = joblib.load("ml/models/scaler.pkl")

scaled     = scaler.transform(features)
raw_scores = -model.score_samples(scaled)
scores     = (raw_scores - raw_scores.min()) / (raw_scores.max() - raw_scores.min())

results          = pd.DataFrame({"epoch": epochs, "score": scores})
results["epoch"] = pd.to_datetime(results["epoch"])

# Jan 2022 — anomalous maneuver period
jan2022 = results[
    (results["epoch"] >= "2022-01-01") & 
    (results["epoch"] <  "2022-02-01")
]

# Quiet post-maneuver period — use for baseline comparison
quiet_period = results[results["epoch"] >= "2022-02-15"]

print("=" * 50)
print(f"Jan 2022 max score       : {jan2022['score'].max():.4f}  (want > 0.6)")
print(f"Post-Feb 2022 max score  : {quiet_period['score'].max():.4f}  (want < 0.3)")
print(f"Post-Feb 2022 mean score : {quiet_period['score'].mean():.4f} (want < 0.15)")

if jan2022['score'].max() > 0.6 and quiet_period['score'].mean() < 0.3:
    print("\nRESULT: MODEL IS GOOD")
else:
    print("\nRESULT: NEEDS MORE WORK")
print("=" * 50)

plt.figure(figsize=(14, 5))
plt.plot(results["epoch"], results["score"], linewidth=0.8, color="steelblue")

# Zoom in on relevant window
plt.xlim(pd.Timestamp("2021-11-20"), pd.Timestamp("2022-04-01"))

plt.axvspan(pd.Timestamp("2022-01-01"), pd.Timestamp("2022-02-01"),
            alpha=0.15, color="red", label="SJ-21 maneuver window")
plt.axhline(0.6, color="orange", linestyle="--", linewidth=1, label="high_risk (0.6)")
plt.axhline(0.3, color="green",  linestyle="--", linewidth=1, label="watch (0.3)")
plt.title("SJ-21 anomaly scores — full history")
plt.ylabel("Anomaly score")
plt.xlabel("Date")
plt.legend()
plt.tight_layout()
plt.show()