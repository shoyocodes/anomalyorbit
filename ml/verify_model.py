import pandas as pd

files = {
    "sj21":       "ml/data/sj21_tles.csv",
    "iss":        "ml/data/iss_tles.csv",
    "gps_iif3":   "ml/data/gps_iif3_tles.csv",
    "sentinel3a": "ml/data/sentinel3a_tles.csv",
}

for name, path in files.items():
    df = pd.read_csv(path)
    print(f"{name:12} — {len(df):>4} rows — epochs: {df['EPOCH'].min()[:10]} to {df['EPOCH'].max()[:10]}")