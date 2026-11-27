
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  Radar,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from "lucide-react";

import {
  getAnomalies,
  getAnomalyById,
} from "../api/anomalyApi";

import { getServices } from "../api/serviceApi";
import { useAuth } from "../context/AuthContext";

import ManualAnomalyAnalysis from "../components/ManualAnomalyAnalysis";

import "../styles/logs.css";

const PAGE_SIZE = 20;

function formatDateTime(timestamp) {
  if (!timestamp) return "—";

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatScore(score) {
  return Number.isFinite(score)
    ? score.toFixed(6)
    : "—";
}

function formatRate(rate) {
  return Number.isFinite(rate)
    ? `${(rate * 100).toFixed(2)}%`
    : "—";
}

export default function AnomaliesPage() {
  const { isAdmin } = useAuth();

  const [anomalies, setAnomalies] = useState([]);
  const [services, setServices] = useState([]);

  const [serviceId, setServiceId] = useState("");
  const [anomalyFilter, setAnomalyFilter] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [serviceError, setServiceError] = useState("");

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const drawerRef = useRef(null);
  const requestRef = useRef(0);
  const detailsRequestRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const data = await getServices();

        if (active) {
          setServices(data);
        }
      } catch {
        if (active) {
          setServiceError(
            "Unable to load monitored services."
          );
        }
      }
    }

    loadServices();

    return () => {
      active = false;
    };
  }, []);

  const fetchAnomalies = useCallback(async () => {
    const requestId = ++requestRef.current;

    setLoading(true);
    setError("");

    try {
      const data = await getAnomalies({
        page,
        size: PAGE_SIZE,
        serviceId,
        anomaly:
          anomalyFilter === ""
            ? undefined
            : anomalyFilter === "true",
      });

      if (requestId !== requestRef.current) {
        return;
      }

      setAnomalies(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);

    } catch (err) {
      if (requestId !== requestRef.current) {
        return;
      }

      setAnomalies([]);
      setTotalPages(0);
      setTotalElements(0);

      setError(
        !err.response
          ? "Unable to connect to the backend server."
          : "Unable to retrieve anomaly results."
      );

    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [page, serviceId, anomalyFilter]);

  useEffect(() => {
    fetchAnomalies();

    return () => {
      requestRef.current += 1;
    };
  }, [fetchAnomalies]);

  function resetFilters() {
    setServiceId("");
    setAnomalyFilter("");
    setPage(0);
  }

  function handleAnalysisComplete() {
    if (
      page === 0 &&
      serviceId === "" &&
      anomalyFilter === ""
    ) {
      fetchAnomalies();
    } else {
      resetFilters();
    }
  }

  function getServiceName(item) {
    return (
      item.serviceName ||
      services.find(
        (service) => service.id === item.serviceId
      )?.serviceName ||
      item.serviceId
    );
  }

  async function openDetails(anomalyId) {
    const requestId = ++detailsRequestRef.current;

    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedAnomaly(null);

    try {
      const data = await getAnomalyById(anomalyId);

      if (requestId === detailsRequestRef.current) {
        setSelectedAnomaly(data);
      }

    } catch {
      if (requestId === detailsRequestRef.current) {
        setDetailsError(
          "Unable to retrieve anomaly details."
        );
      }

    } finally {
      if (requestId === detailsRequestRef.current) {
        setDetailsLoading(false);
      }
    }
  }

  const closeDetails = useCallback(() => {
    detailsRequestRef.current += 1;

    setDetailsOpen(false);
    setSelectedAnomaly(null);
    setDetailsLoading(false);
    setDetailsError("");
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;

    if (!drawer) return;

    if (detailsOpen && !drawer.open) {
      drawer.showModal();
    } else if (!detailsOpen && drawer.open) {
      drawer.close();
    }

    if (!detailsOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [detailsOpen]);

  return (
    <section className="anomalies-page">

      <div className="overview-heading">

        <h1>Anomaly Detection</h1>

        <p>
          Identify unusual application activity
          using machine learning.
        </p>

      </div>

      {/* Machine learning model information */}

      <article className="overview-panel">

        <Radar size={24} />

        <h2>Isolation Forest</h2>

        <p>
          Application activity is analyzed using
          one-minute log windows to identify
          abnormal patterns.
        </p>

        <p>
          Anomaly scores indicate abnormality
          according to the model, not a probability
          of system failure.
        </p>

      </article>

      {/* Administrator-only manual analysis */}

      {isAdmin && (
        <ManualAnomalyAnalysis
          services={services}
          onAnalysisComplete={handleAnalysisComplete}
        />
      )}

      {/* Filters */}

      <article className="overview-panel">

        <div className="logs-filters">

          <label>

            Service

            <select
              value={serviceId}
              disabled={loading}
              onChange={(event) => {
                setServiceId(event.target.value);
                setPage(0);
              }}
            >

              <option value="">
                All Services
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

            Classification

            <select
              value={anomalyFilter}
              disabled={loading}
              onChange={(event) => {
                setAnomalyFilter(event.target.value);
                setPage(0);
              }}
            >

              <option value="">
                All Results
              </option>

              <option value="true">
                Anomalous
              </option>

              <option value="false">
                Normal
              </option>

            </select>

          </label>

          <button
            type="button"
            onClick={resetFilters}
            disabled={loading}
          >
            Reset filters
          </button>

          <button
            type="button"
            onClick={fetchAnomalies}
            disabled={loading}
          >

            <RefreshCw
              size={16}
              className={loading ? "spin" : ""}
            />

            Refresh

          </button>

        </div>

        {serviceError && (
          <p role="alert">{serviceError}</p>
        )}

      </article>

      {/* Anomaly results */}

      <article className="overview-panel">

        <div className="overview-panel-header">

          <h2>Anomaly Analysis Results</h2>

          <span>
            {totalElements.toLocaleString()} records
          </span>

        </div>

        {error && (

          <div className="overview-error" role="alert">

            <AlertCircle size={20} />

            <span>{error}</span>

            <button
              type="button"
              onClick={fetchAnomalies}
            >
              Retry
            </button>

          </div>

        )}

        {loading ? (

          <div className="overview-loading">

            <LoaderCircle
              size={24}
              className="spin"
            />

            <span>Loading anomaly results...</span>

          </div>

        ) : anomalies.length > 0 ? (

          <div
            className="logs-table-wrapper"
            style={{ overflowX: "auto" }}
          >

            <table className="logs-table">

              <thead>

                <tr>
                  <th>Window Start</th>
                  <th>Service</th>
                  <th>Total Logs</th>
                  <th>Errors</th>
                  <th>Warnings</th>
                  <th>Anomaly Score</th>
                  <th>Classification</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {anomalies.map((item) => (

                  <tr key={item.id}>

                    <td>
                      {formatDateTime(item.windowStart)}
                    </td>

                    <td>{getServiceName(item)}</td>

                    <td>{item.totalLogs}</td>

                    <td>{item.errorCount}</td>

                    <td>{item.warningCount}</td>

                    <td>
                      {formatScore(item.anomalyScore)}
                    </td>

                    <td>

                      <span
                        className={
                          item.anomaly
                            ? "drawer-level drawer-level-error"
                            : "drawer-level drawer-level-info"
                        }
                      >
                        {item.anomaly
                          ? "ANOMALOUS"
                          : "NORMAL"}
                      </span>

                    </td>

                    <td>

                      <button
                        type="button"
                        onClick={() =>
                          openDetails(item.id)
                        }
                        aria-label="View anomaly details"
                      >

                        <Eye size={17} />

                        View

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : !error ? (

          <div className="overview-placeholder">
            No matching anomaly results found.
          </div>

        ) : null}

        {/* Pagination */}

        {!error && totalPages > 0 && (

          <div className="logs-pagination">

            <span>
              Showing {page * PAGE_SIZE + 1}
              {"–"}
              {Math.min(
                (page + 1) * PAGE_SIZE,
                totalElements
              )}
              {" of "}
              {totalElements}
            </span>

            <div>

              <button
                type="button"
                disabled={page === 0 || loading}
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
              >

                <ChevronLeft size={17} />

                Previous

              </button>

              <span>
                Page {page + 1} of {totalPages}
              </span>

              <button
                type="button"
                disabled={
                  page >= totalPages - 1 || loading
                }
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
              >

                Next

                <ChevronRight size={17} />

              </button>

            </div>

          </div>

        )}

      </article>

      {/* Right-side anomaly details drawer */}

      <dialog
        ref={drawerRef}
        className="log-details-drawer"
        aria-labelledby="anomaly-drawer-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDetails();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDetails();
          }
        }}
      >

        <div className="log-drawer-inner">

          <header className="log-drawer-header">

            <div>

              <h2 id="anomaly-drawer-title">
                Anomaly Details
              </h2>

              <p>
                Inspect machine learning analysis results.
              </p>

            </div>

            <button
              type="button"
              className="log-drawer-close"
              onClick={closeDetails}
              aria-label="Close anomaly details"
            >
              <X size={22} />
            </button>

          </header>

          <div className="log-drawer-body">

            {detailsLoading && (

              <div
                className="log-drawer-loading"
                role="status"
              >

                <LoaderCircle
                  size={26}
                  className="spin"
                />

                <span>Loading anomaly details...</span>

              </div>

            )}

            {detailsError && (

              <div
                className="log-drawer-error"
                role="alert"
              >

                <AlertCircle size={20} />

                <span>{detailsError}</span>

              </div>

            )}

            {selectedAnomaly && (

              <>

                <div className="log-drawer-summary">

                  <span
                    className={
                      selectedAnomaly.anomaly
                        ? "drawer-level drawer-level-error"
                        : "drawer-level drawer-level-info"
                    }
                  >
                    {selectedAnomaly.anomaly
                      ? "ANOMALOUS"
                      : "NORMAL"}
                  </span>

                  <h3>
                    {getServiceName(selectedAnomaly)}
                  </h3>

                  <p>
                    Anomaly score:{" "}
                    {formatScore(
                      selectedAnomaly.anomalyScore
                    )}
                  </p>

                </div>

                <section className="log-drawer-section">

                  <h3>Analysis Information</h3>

                  <dl className="log-drawer-fields">

                    <div>
                      <dt>Analysis ID</dt>
                      <dd>{selectedAnomaly.id}</dd>
                    </div>

                    <div>
                      <dt>Window Start</dt>
                      <dd>
                        {formatDateTime(
                          selectedAnomaly.windowStart
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Window End</dt>
                      <dd>
                        {formatDateTime(
                          selectedAnomaly.windowEnd
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Analyzed At</dt>
                      <dd>
                        {formatDateTime(
                          selectedAnomaly.createdAt
                        )}
                      </dd>
                    </div>

                  </dl>

                </section>

                <section className="log-drawer-section">

                  <h3>Log Statistics</h3>

                  <dl className="log-drawer-fields">

                    <div>
                      <dt>Total Logs</dt>
                      <dd>
                        {selectedAnomaly.totalLogs}
                      </dd>
                    </div>

                    <div>
                      <dt>Error Count</dt>
                      <dd>
                        {selectedAnomaly.errorCount}
                      </dd>
                    </div>

                    <div>
                      <dt>Warning Count</dt>
                      <dd>
                        {selectedAnomaly.warningCount}
                      </dd>
                    </div>

                    <div>
                      <dt>Error Rate</dt>
                      <dd>
                        {formatRate(
                          selectedAnomaly.errorRate
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Warning Rate</dt>
                      <dd>
                        {formatRate(
                          selectedAnomaly.warningRate
                        )}
                      </dd>
                    </div>

                  </dl>

                </section>

                <section className="log-drawer-section">

                  <h3>Machine Learning Model</h3>

                  <dl className="log-drawer-fields">

                    <div>
                      <dt>Model Name</dt>
                      <dd>
                        {selectedAnomaly.modelName}
                      </dd>
                    </div>

                    <div>
                      <dt>Model Version</dt>
                      <dd>
                        {selectedAnomaly.modelVersion}
                      </dd>
                    </div>

                    <div>
                      <dt>Anomaly Score</dt>
                      <dd>
                        {formatScore(
                          selectedAnomaly.anomalyScore
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Classification</dt>
                      <dd>
                        {selectedAnomaly.anomaly
                          ? "Anomalous"
                          : "Normal"}
                      </dd>
                    </div>

                  </dl>

                </section>

                <section className="log-drawer-section">

                  <h3>Interpretation</h3>

                  <div className="log-drawer-message">

                    {selectedAnomaly.anomaly
                      ? "The Isolation Forest model identified abnormal activity within this log window. Further investigation may be required."
                      : "The Isolation Forest model classified this log window as normal."}

                    {" The classification is based on the trained model and does not independently confirm a system failure."}

                  </div>

                </section>

              </>

            )}

          </div>

          <footer className="log-drawer-footer">

            <button
              type="button"
              onClick={closeDetails}
            >
              Close
            </button>

          </footer>

        </div>

      </dialog>

    </section>
  );
}
