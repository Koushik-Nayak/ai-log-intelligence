
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  FileText,
  AlertCircle,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { getIncidentLogs } from "../api/incidentApi";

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

function AssociatedLogsContent({ incidentId }) {
  const [logs, setLogs] = useState([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestRef = useRef(0);

  const fetchLogs = useCallback(async () => {
    const requestId = ++requestRef.current;

    setLoading(true);
    setError("");

    try {
      const data = await getIncidentLogs(
        incidentId,
        {
          page,
          size: PAGE_SIZE,
        }
      );

      if (requestId !== requestRef.current) {
        return;
      }

      setLogs(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);

    } catch (err) {
      if (requestId !== requestRef.current) {
        return;
      }

      setLogs([]);
      setTotalPages(0);
      setTotalElements(0);

      setError(
        err.response?.status === 404
          ? "Incident not found."
          : !err.response
          ? "Unable to connect to the backend server."
          : "Unable to retrieve associated logs."
      );

    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [incidentId, page]);

  useEffect(() => {
    fetchLogs();

    return () => {
      requestRef.current += 1;
    };
  }, [fetchLogs]);

  return (
    <section className="log-drawer-section incident-associated-logs">

      {/* Section heading */}

      <div className="associated-logs-header">

        <FileText size={20} />

        <h3>Associated Application Logs</h3>

        <span>
          {totalElements.toLocaleString()} logs
        </span>

        <button
          type="button"
          onClick={fetchLogs}
          disabled={loading}
          aria-label="Refresh associated logs"
        >

          <RefreshCw
            size={16}
            className={loading ? "spin" : ""}
          />

        </button>

      </div>

      <p>
        Application logs linked to this incident
        by the incident correlation engine.
      </p>

      {/* Loading state */}

      {loading && (

        <div className="overview-loading">

          <LoaderCircle
            size={22}
            className="spin"
          />

          <span>Loading associated logs...</span>

        </div>

      )}

      {/* Error state */}

      {!loading && error && (

        <div
          className="overview-error"
          role="alert"
        >

          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={fetchLogs}
          >
            Retry
          </button>

        </div>

      )}

      {/* Associated log records */}

      {!loading && !error && logs.length > 0 && (

        <div className="associated-logs-list">

          {logs.map((log) => (

            <article
              key={log.id}
              className="associated-log-card"
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "12px",
                marginTop: "10px",
              }}
            >

              <div className="associated-log-header">

                <span
                  className={
                    `drawer-level drawer-level-${log.level.toLowerCase()}`
                  }
                >
                  {log.level}
                </span>

                <p>
                  {formatDateTime(log.timestamp)}
                </p>

              </div>

              <p className="log-drawer-message">
                {log.message}
              </p>

              {log.traceId && (

                <p
                  style={{
                    fontSize: "12px",
                    overflowWrap: "anywhere",
                  }}
                >
                  Trace ID: {log.traceId}
                </p>

              )}

            </article>

          ))}

        </div>

      )}

      {/* Empty state */}

      {!loading && !error && logs.length === 0 && (

        <div className="overview-placeholder">

          No application logs are associated
          with this incident.

        </div>

      )}

      {/* Pagination */}

      {!loading && !error && totalPages > 0 && (

        <div
          className="logs-pagination"
          style={{ marginTop: "16px" }}
        >

          <p>
            Showing {page * PAGE_SIZE + 1}
            {"–"}
            {Math.min(
              (page + 1) * PAGE_SIZE,
              totalElements
            )}
            {" of "}
            {totalElements}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              marginTop: "8px",
            }}
          >

            <button
              type="button"
              disabled={page === 0 || loading}
              onClick={() =>
                setPage((previous) => previous - 1)
              }
            >

              <ChevronLeft size={16} />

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

              <ChevronRight size={16} />

            </button>

          </div>

        </div>

      )}

    </section>
  );
}

export default function IncidentAssociatedLogs({
  incidentId,
}) {
  if (!incidentId) {
    return null;
  }

  return (
    <AssociatedLogsContent
      key={incidentId}
      incidentId={incidentId}
    />
  );
}
