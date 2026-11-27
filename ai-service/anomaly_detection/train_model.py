from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import IsolationForest

from anomaly_detection.generate_dataset import (
    DATASET_PATH,
    FEATURES
)


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "isolation_forest.joblib"


def train_model():

    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            "Training dataset not found. Generate it first."
        )

    training_data = np.loadtxt(
        DATASET_PATH,
        delimiter=",",
        skiprows=1
    )

    if training_data.ndim != 2:
        raise ValueError("Invalid training dataset")

    if training_data.shape[1] != len(FEATURES):
        raise ValueError("Unexpected number of features")

    if not np.isfinite(training_data).all():
        raise ValueError("Dataset contains invalid values")

    print("Training Isolation Forest model...")
    print(f"Training samples: {training_data.shape[0]}")
    print(f"Number of features: {training_data.shape[1]}")

    model = IsolationForest(
        n_estimators=100,
        contamination=0.02,
        random_state=42,
        n_jobs=1
    )

    model.fit(training_data)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    joblib.dump(
        {
            "model": model,
            "features": FEATURES,
            "model_name": "Isolation Forest",
            "model_version": "1.0.0"
        },
        MODEL_PATH,
        compress=3
    )

    print("Model trained successfully")
    print(f"Model saved at: {MODEL_PATH}")


if __name__ == "__main__":
    train_model()