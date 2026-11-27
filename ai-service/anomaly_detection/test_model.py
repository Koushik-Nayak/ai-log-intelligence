from anomaly_detection.predict import predict_anomaly


def test_model():

    test_cases = [
        ("Normal traffic", 100, 2, 5, "NORMAL"),
        ("Normal high traffic", 180, 4, 9, "NORMAL"),
        ("Normal low traffic", 40, 1, 2, "NORMAL"),
        ("High error rate", 100, 70, 10, "ANOMALY"),
        ("High warning rate", 100, 2, 80, "ANOMALY"),
        ("Sudden traffic spike", 1000, 20, 50, "ANOMALY")
    ]

    passed = 0

    for name, total, errors, warnings, expected in test_cases:

        result = predict_anomaly(total, errors, warnings)

        actual = result["classification"]
        success = actual == expected

        if success:
            passed += 1

        print("-" * 50)
        print(f"Test case: {name}")
        print(f"Total logs: {total}")
        print(f"Error count: {errors}")
        print(f"Warning count: {warnings}")
        print(f"Expected: {expected}")
        print(f"Predicted: {actual}")
        print(f"Anomaly score: {result['anomaly_score']}")
        print(f"Result: {'PASS' if success else 'FAIL'}")

    print("=" * 50)
    print(f"Tests passed: {passed}/{len(test_cases)}")


if __name__ == "__main__":
    test_model()