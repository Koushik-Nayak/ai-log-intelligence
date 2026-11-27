import joblib
import numpy as np
from functools import lru_cache

from anomaly_detection.train_model import MODEL_PATH
from anomaly_detection.generate_dataset import FEATURES


@lru_cache(maxsize=1)
def load_model():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Trained model not found. Train the model first."
        )

    model_data = joblib.load(MODEL_PATH)

    if model_data["features"] != FEATURES:
        raise ValueError("Model feature configuration mismatch")

    return model_data


def predict_anomaly(total_logs, error_count, warning_count):

    if any(
        type(value) is not int
        for value in [total_logs, error_count, warning_count]
    ):
        raise ValueError("Log counts must be integers")

    if total_logs <= 0:
        raise ValueError("Total logs must be greater than zero")

    if error_count < 0 or warning_count < 0:
        raise ValueError("Log counts cannot be negative")

    if error_count + warning_count > total_logs:
        raise ValueError(
            "Error and warning counts cannot exceed total logs"
        )

    error_rate = error_count / total_logs
    warning_rate = warning_count / total_logs

    input_data = np.array([[
        total_logs,
        error_count,
        warning_count,
        error_rate,
        warning_rate
    ]], dtype=float)

    model_data = load_model()
    model = model_data["model"]

    prediction = int(model.predict(input_data)[0])

    anomaly_score = float(
        -model.decision_function(input_data)[0]
    )

    is_anomaly = prediction == -1

    return {
        "is_anomaly": is_anomaly,
        "classification": "ANOMALY" if is_anomaly else "NORMAL",
        "anomaly_score": round(anomaly_score, 6),
        "model_name": model_data["model_name"],
        "model_version": model_data["model_version"],
        "features": {
            "total_logs": total_logs,
            "error_count": error_count,
            "warning_count": warning_count,
            "error_rate": round(error_rate, 6),
            "warning_rate": round(warning_rate, 6)
        }
    }