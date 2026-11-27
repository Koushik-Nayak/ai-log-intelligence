import csv
from pathlib import Path

import numpy as np


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DATASET_PATH = DATA_DIR / "training_data.csv"

FEATURES = [
    "total_logs",
    "error_count",
    "warning_count",
    "error_rate",
    "warning_rate"
]


def generate_dataset(num_samples=2000):
    rng = np.random.default_rng(42)

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with DATASET_PATH.open("w", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(FEATURES)

        for _ in range(num_samples):
            total_logs = int(rng.integers(20, 201))

            error_count = int(
                rng.binomial(total_logs, 0.02)
            )

            warning_count = int(
                rng.binomial(total_logs - error_count, 0.05)
            )

            error_rate = error_count / total_logs
            warning_rate = warning_count / total_logs

            writer.writerow([
                total_logs,
                error_count,
                warning_count,
                round(error_rate, 6),
                round(warning_rate, 6)
            ])

    print("Training dataset generated successfully")
    print(f"Total samples: {num_samples}")
    print(f"Total features: {len(FEATURES)}")
    print(f"Dataset location: {DATASET_PATH}")


if __name__ == "__main__":
    generate_dataset()