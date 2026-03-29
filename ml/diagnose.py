# save as ml/diagnose.py, run once, then delete
import pandas as pd
import numpy as np
from feature_extraction import load_and_sort_tles, extract_features, get_epochs

files = {
    "sj21":      "ml/data/sj21_tles.csv",
    "gps_iif3":  "ml/data/gps_iif3_tles.csv",
    "sentinel3a":"ml/data/sentinel3a_tles.csv",
}

for name, path in files.items():
    df     = load_and_sort_tles(path)
    feats  = extract_features(df)
    epochs = get_epochs(df)
    
    print(f"\n{name}")
    print(f"  Δmean_motion  mean={feats[:,0].mean():.6f}  std={feats[:,0].std():.6f}  max={np.abs(feats[:,0]).max():.6f}")
    print(f"  Δinclination  mean={feats[:,1].mean():.6f}  std={feats[:,1].std():.6f}  max={np.abs(feats[:,1]).max():.6f}")
    print(f"  Δeccentricity mean={feats[:,2].mean():.6f}  std={feats[:,2].std():.6f}  max={np.abs(feats[:,2]).max():.6f}")
    print(f"  ΔRAAN         mean={feats[:,3].mean():.6f}  std={feats[:,3].std():.6f}  max={np.abs(feats[:,3]).max():.6f}")