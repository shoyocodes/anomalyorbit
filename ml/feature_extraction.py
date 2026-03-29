import pandas as pd
import numpy as np

def load_and_sort_tles(filepath):
    """
    Loads the CSV and sorts by date.
    TLE rows MUST be in chronological order before computing deltas.
    """
    df = pd.read_csv(filepath)
    df["epoch"] = pd.to_datetime(df["EPOCH"])
    df = df.sort_values("epoch").reset_index(drop=True)
    return df


def extract_features(df):
    """
    Computes ABSOLUTE delta features between consecutive TLE rows.
    Also applies light smoothing to reduce noise.

    Returns:
        np.array of shape (n-1, 4)
    """
    # ── Compute absolute deltas ────────────────────────────────────────────
    delta_mean_motion  = df["MEAN_MOTION"].diff().abs()
    delta_inclination  = df["INCLINATION"].diff().abs()
    delta_eccentricity = df["ECCENTRICITY"].diff().abs()

    # ── Fixed RAAN wraparound ─────────────────────────────────────────────
    delta_raan = []
    for i in range(len(df)):
        if i == 0:
            delta_raan.append(0)
        else:
            delta = df["RA_OF_ASC_NODE"].iloc[i] - df["RA_OF_ASC_NODE"].iloc[i-1]
            if delta > 180:
                delta -= 360
            elif delta < -180:
                delta += 360
            delta_raan.append(abs(delta))
    delta_raan = pd.Series(delta_raan)

    # ── Optional smoothing (VERY useful to reduce noise) ───────────────────
    delta_mean_motion  = delta_mean_motion.rolling(3).mean()
    delta_inclination  = delta_inclination.rolling(3).mean()
    delta_eccentricity = delta_eccentricity.rolling(3).mean()
    delta_raan         = delta_raan.rolling(3).mean()

    # ── Combine into feature matrix ────────────────────────────────────────
    features = np.column_stack([
        delta_mean_motion,
        delta_inclination,
        delta_eccentricity,
        delta_raan
    ])

    # ── Remove NaN rows (from diff + rolling) ──────────────────────────────
    features = features[~np.isnan(features).any(axis=1)]

    return features


def get_epochs(df):
    """
    Returns epoch timestamps aligned with features.
    (Drop first few rows due to diff + rolling)
    """
    return df["epoch"].iloc[3:].reset_index(drop=True)


# ✅ TEST BLOCK
if __name__ == "__main__":
    filepath = "ml/data/compass_g2_tles.csv"

    df = load_and_sort_tles(filepath)
    features = extract_features(df)
    epochs = get_epochs(df)

    print("Feature shape:", features.shape)
    print("First 5 feature rows:\n", features[:5])