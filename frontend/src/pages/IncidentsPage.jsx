
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";

import { getIncidents } from "../api/incidentApi";
import { getServices } from "../api/serviceApi";

import IncidentDetailsDrawer from "../components/IncidentDetailsDrawer";

import "../styles/logs.css";

const PAGE_SIZE = 20;

const statuses = [
  "OPEN",
  "INVESTIGATING",
  "RESOLVED",
];

const severities = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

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

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);

  const [serviceId, setServiceId] = useState("");
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [serviceError, setServiceError] = useState("");

  const [selectedIncidentId, setSelectedIncidentId] =
    useState(null);

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const requestRef = useRef(0);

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

  const fetchIncidents = useCallback(async () => {
    const requestId = ++requestRef.current;

    setLoading(true);
    setError("");

    try {
      const data = await getIncidents({
        page,
        size: PAGE_SIZE,
        serviceId,
        status,
        severity,
      });

      if (requestId !== requestRef.current) {
        return;
      }

      if (
        page > 0 &&
        page >= data.totalPages
      ) {
        setPage(
          Math.max(0, data.totalPages - 1)
        );

        return;
      }

      setIncidents(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);

    } catch (err) {
      if (requestId !== requestRef.current) {
        return;
      }

      setIncidents([]);
      setTotalPages(0);
      setTotalElements(0);

      setError(
        !err.response
          ? "Unable to connect to the backend server."
          : "Unable to retrieve incidents."
      );

    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [page, serviceId, status, severity]);

  useEffect(() => {
    fetchIncidents();

    return () => {
      requestRef.current += 1;
    };
  }, [fetchIncidents, refreshVersion]);

  function resetFilters() {
    setServiceId("");
    setStatus("");
    setSeverity("");
    setPage(0);
    setSelectedIncidentId(null);
  }

  function handleServiceChange(event) {
    setServiceId(event.target.value);
    setSeverity("");
    setPage(0);
    setSelectedIncidentId(null);
  }

  function handleStatusChange(event) {
    setStatus(event.target.value);
    setSeverity("");
    setPage(0);
    setSelectedIncidentId(null);
  }

  function handleSeverityChange(event) {
    setSeverity(event.target.value);
    setServiceId("");
    setStatus("");
    setPage(0);
    setSelectedIncidentId(null);
  }

  function getServiceName(incident) {
    return (
      incident.serviceName ||
      services.find(
        (service) =>
          service.id === incident.serviceId
      )?.serviceName ||
      incident.serviceId
    );
  }

  function openIncidentDetails(incidentId) {
    setSelectedIncidentId(incidentId);
  }

  function closeIncidentDetails() {
    setSelectedIncidentId(null);
  }

  function handleIncidentUpdated() {
    setRefreshVersion(
      (previous) => previous + 1
    );
  }

  return (
    <section className="incidents-page">

      {/* Page heading */}

      <div className="overview-heading">

        <h1>Incident Management</h1>

        <p>
          Monitor, investigate and manage detected
          application incidents.
        </p>

      </div>

      {/* Incident correlation information */}

      <article className="overview-panel">

        <AlertTriangle size={24} />

        <h2>Intelligent Incident Correlation</h2>

        <p>
          Related error and warning logs are grouped
          into incidents based on application activity,
          anomaly results and error patterns.
        </p>

        <p>
          Incident severity is determined using
          the backend correlation rules.
        </p>

      </article>

      {/* Incident filters */}

      <article className="overview-panel">

        <div className="logs-filters">

          <label>

            Service

            <select
              value={serviceId}
              onChange={handleServiceChange}
              disabled={loading}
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

            Status

            <select
              value={status}
              onChange={handleStatusChange}
              disabled={loading}
            >

              <option value="">
                All Statuses
              </option>

              {statuses.map((item) => (

                <option key={item} value={item}>
                  {item}
                </option>

              ))}

            </select>

          </label>

          <label>

            Severity

            <select
              value={severity}
              onChange={handleSeverityChange}
              disabled={loading}
            >

              <option value="">
                All Severities
              </option>

              {severities.map((item) => (

                <option key={item} value={item}>
                  {item}
                </option>

              ))}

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
            onClick={fetchIncidents}
            disabled={loading}
          >

            <RefreshCw
              size={16}
              className={loading ? "spin" : ""}
            />

            Refresh

          </button>

        </div>

        <p>
          Severity filtering is applied separately
          from service and status filtering.
        </p>

        {serviceError && (
          <p role="alert">{serviceError}</p>
        )}

      </article>

      {/* Incident results */}

      <article className="overview-panel">

        <div className="overview-panel-header">

          <h2>Detected Incidents</h2>

          <span>
            {totalElements.toLocaleString()} records
          </span>

        </div>

        {error && (

          <div
            className="overview-error"
            role="alert"
          >

            <AlertCircle size={20} />

            <span>{error}</span>

            <button
              type="button"
              onClick={fetchIncidents}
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

            <span>Loading incidents...</span>

          </div>

        ) : incidents.length > 0 ? (

          <div
            className="logs-table-wrapper"
            style={{ overflowX: "auto" }}
          >

            <table className="logs-table">

              <thead>

                <tr>
                  <th>Incident</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Associated Logs</th>
                  <th>First Seen</th>
                  <th>Last Seen</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {incidents.map((incident) => (

                  <tr key={incident.id}>

                    <td>{incident.title}</td>

                    <td>
                      {getServiceName(incident)}
                    </td>

                    <td>

                      <span
                        className={
                          `severity-badge severity-${incident.severity.toLowerCase()}`
                        }
                      >
                        {incident.severity}
                      </span>

                    </td>

                    <td>

                      <span
                        className={
                          `status-badge status-${incident.status.toLowerCase()}`
                        }
                      >
                        {incident.status}
                      </span>

                    </td>

                    <td>{incident.logCount}</td>

                    <td>
                      {formatDateTime(
                        incident.firstSeen
                      )}
                    </td>

                    <td>
                      {formatDateTime(
                        incident.lastSeen
                      )}
                    </td>

                    <td>

                      <button
                        type="button"
                        onClick={() =>
                          openIncidentDetails(
                            incident.id
                          )
                        }
                        aria-label={
                          `View ${incident.title}`
                        }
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
            No matching incidents found.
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
                onClick={() => {
                  setSelectedIncidentId(null);
                  setPage((previous) => previous - 1);
                }}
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
                onClick={() => {
                  setSelectedIncidentId(null);
                  setPage((previous) => previous + 1);
                }}
              >

                Next

                <ChevronRight size={17} />

              </button>

            </div>

          </div>

        )}

      </article>

      {/* Incident details drawer */}

      <IncidentDetailsDrawer
        incidentId={selectedIncidentId}
        onClose={closeIncidentDetails}
        onIncidentUpdated={handleIncidentUpdated}
      />

    </section>
  );
}
