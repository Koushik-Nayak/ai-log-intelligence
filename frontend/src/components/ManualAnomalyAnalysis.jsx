
import { useState } from "react";

import {
  Radar,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { analyzeLogWindow } from "../api/anomalyApi";

function formatScore(score) {
  return Number.isFinite(score)
    ? score.toFixed(6)
    : "—";
}

export default function ManualAnomalyAnalysis({
  services = [],
  onAnalysisComplete,
}) {
  const [serviceId, setServiceId] = useState("");
  const [windowStart, setWindowStart] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handleAnalyze(event) {
    event.preventDefault();

    if (analyzing) return;

    setError("");
    setResult(null);

    if (!serviceId) {
      setError("Please select a monitored service.");
      return;
    }

    if (!windowStart) {
      setError("Please select a log window.");
      return;
    }

    const selectedDate = new Date(windowStart);

    if (Number.isNaN(selectedDate.getTime())) {
      setError("Please select a valid date and time.");
      return;
    }

    selectedDate.setSeconds(0, 0);

    const windowEnd =
      selectedDate.getTime() + 60 * 1000;

    if (windowEnd > Date.now()) {
      setError(
        "Please select a completed one-minute log window."
      );
      return;
    }

    setAnalyzing(true);

    try {
      const data = await analyzeLogWindow(
        serviceId,
        selectedDate.toISOString()
      );

      setResult(data);

      if (onAnalysisComplete) {
        onAnalysisComplete();
      }

    } catch (err) {
      const status = err.response?.status;

      if (status === 403) {
        setError(
          "Only administrators can trigger manual analysis."
        );

      } else if (status === 422) {
        setError(
          "Insufficient log activity. Select a one-minute window containing at least 20 application logs."
        );

      } else if (status === 400) {
        setError(
          "Invalid analysis request. Please select a valid, completed one-minute log window."
        );

      } else if (status === 404) {
        setError(
          "The selected monitored service was not found."
        );

      } else if (status === 503) {
        setError(
          "The AI service is currently unavailable. Ensure the Python service is running."
        );

      } else if (status === 502) {
        setError(
          "The AI service returned an invalid response. Please try again."
        );

      } else if (status === 401) {
        setError(
          "Your session has expired. Please sign in again."
        );

      } else if (!err.response) {
        setError(
          "Unable to connect to the backend server."
        );

      } else {
        setError(
          "Anomaly analysis failed. Please try again."
        );
      }

    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <article className="overview-panel manual-analysis-panel">

      <div className="overview-panel-header">

        <div>

          <h2>Manual Anomaly Analysis</h2>

          <p>
            Analyze a completed one-minute log window
            using the Isolation Forest model.
          </p>

        </div>

        <Radar size={24} />

      </div>

      <form
        className="manual-analysis-form"
        onSubmit={handleAnalyze}
      >

        <label>

          Monitored Service

          <select
            value={serviceId}
            onChange={(event) => {
              setServiceId(event.target.value);
              setResult(null);
              setError("");
            }}
            disabled={analyzing}
            required
          >

            <option value="">
              Select a service
            </option>

            {services.map((service) => (

              <option
                key={service.id}
                value={service.id}
              >
                {service.serviceName}
              </option>

            ))}

          </select>

        </label>

        <label>

          Window Start (Local Time)

          <input
            type="datetime-local"
            value={windowStart}
            step={60}
            onChange={(event) => {
              setWindowStart(event.target.value);
              setResult(null);
              setError("");
            }}
            disabled={analyzing}
            required
          />

        </label>

        <button
          type="submit"
          disabled={
            analyzing ||
            !serviceId ||
            !windowStart
          }
        >

          {analyzing ? (

            <>

              <LoaderCircle
                size={18}
                className="spin"
              />

              Analyzing...

            </>

          ) : (

            <>

              <Radar size={18} />

              Run Analysis

            </>

          )}

        </button>

      </form>

      <p className="manual-analysis-hint">
        The selected window must contain at least
        20 application logs. The model analyzes
        activity within a single minute.
      </p>

      {error && (

        <div
          className="overview-error"
          role="alert"
        >

          <AlertCircle size={20} />

          <span>{error}</span>

        </div>

      )}

      {result && (

        <div
          className="manual-analysis-result"
          role="status"
        >

          <div className="overview-panel-header">

            <CheckCircle2
              size={22}
              color="#16a34a"
            />

            <h3>Analysis Completed</h3>

          </div>

          <span
            className={
              result.anomaly
                ? "drawer-level drawer-level-error"
                : "drawer-level drawer-level-info"
            }
          >
            {result.anomaly
              ? "ANOMALOUS"
              : "NORMAL"}
          </span>

          <dl className="log-drawer-fields">

            <div>
              <dt>Total Logs</dt>
              <dd>{result.totalLogs}</dd>
            </div>

            <div>
              <dt>Error Count</dt>
              <dd>{result.errorCount}</dd>
            </div>

            <div>
              <dt>Warning Count</dt>
              <dd>{result.warningCount}</dd>
            </div>

            <div>
              <dt>Anomaly Score</dt>
              <dd>
                {formatScore(result.anomalyScore)}
              </dd>
            </div>

            <div>
              <dt>Model</dt>
              <dd>{result.modelName}</dd>
            </div>

            <div>
              <dt>Model Version</dt>
              <dd>{result.modelVersion}</dd>
            </div>

          </dl>

          <p>
            The analysis result has been returned
            by the backend.
          </p>

        </div>

      )}

    </article>
  );
}
