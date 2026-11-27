
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  Search,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from "lucide-react";

import {
  getLogs,
  searchLogs,
  getLogById,
} from "../api/logApi";

import { getServices } from "../api/serviceApi";

import "../styles/logs.css";

const PAGE_SIZE = 20;

const logLevels = [
  "INFO",
  "WARN",
  "ERROR",
  "DEBUG",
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

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [services, setServices] = useState([]);

  const [level, setLevel] = useState("");
  const [serviceId, setServiceId] = useState("");

  const [keyword, setKeyword] = useState("");
  const [activeKeyword, setActiveKeyword] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [serviceError, setServiceError] = useState("");

  const [selectedLog, setSelectedLog] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const drawerRef = useRef(null);
  const detailsRequestRef = useRef(0);

  const isSearchMode = Boolean(activeKeyword);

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

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      let data;

      if (activeKeyword) {
        data = await searchLogs({
          keyword: activeKeyword,
          page,
          size: PAGE_SIZE,
        });
      } else {
        data = await getLogs({
          page,
          size: PAGE_SIZE,
          serviceId,
          level,
        });
      }

      setLogs(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);

    } catch (err) {
      setLogs([]);
      setTotalPages(0);
      setTotalElements(0);

      if (!err.response) {
        setError(
          "Unable to connect to the backend server."
        );
      } else {
        setError(
          "Unable to retrieve application logs."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [page, serviceId, level, activeKeyword]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  function handleSearch(event) {
    event.preventDefault();

    const value = keyword.trim();

    if (!value) return;

    setPage(0);
    setLevel("");
    setServiceId("");

    if (value === activeKeyword && page === 0) {
      fetchLogs();
    } else {
      setActiveKeyword(value);
    }
  }

  function clearSearch() {
    setKeyword("");
    setActiveKeyword("");
    setPage(0);
  }

  function resetFilters() {
    setKeyword("");
    setActiveKeyword("");
    setLevel("");
    setServiceId("");
    setPage(0);
  }

  async function openLogDetails(logId) {
    const requestId = ++detailsRequestRef.current;

    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedLog(null);

    try {
      const data = await getLogById(logId);

      if (requestId === detailsRequestRef.current) {
        setSelectedLog(data);
      }

    } catch {
      if (requestId === detailsRequestRef.current) {
        setDetailsError(
          "Unable to retrieve log details."
        );
      }
    } finally {
      if (requestId === detailsRequestRef.current) {
        setDetailsLoading(false);
      }
    }
  }

  const closeLogDetails = useCallback(() => {
    detailsRequestRef.current += 1;

    setDetailsOpen(false);
    setSelectedLog(null);
    setDetailsError("");
    setDetailsLoading(false);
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
    <section className="logs-page">

      <div className="overview-heading">

        <h1>Log Explorer</h1>

        <p>
          Browse, search and inspect application logs
          across monitored services.
        </p>

      </div>

      {/* Search and filters */}

      <article className="overview-panel">

        <form
          className="logs-search-form"
          onSubmit={handleSearch}
        >

          <Search size={18} />

          <input
            type="search"
            placeholder="Search log messages..."
            value={keyword}
            maxLength={200}
            onChange={(event) =>
              setKeyword(event.target.value)
            }
            aria-label="Search log messages"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !keyword.trim()}
          >
            Search
          </button>

          {isSearchMode && (
            <button
              type="button"
              onClick={clearSearch}
              disabled={loading}
            >
              Clear search
            </button>
          )}

        </form>

        <div className="logs-filters">

          <label>

            Severity

            <select
              value={level}
              disabled={isSearchMode || loading}
              onChange={(event) => {
                setLevel(event.target.value);
                setPage(0);
              }}
            >

              <option value="">
                All Levels
              </option>

              {logLevels.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

          </label>

          <label>

            Service

            <select
              value={serviceId}
              disabled={isSearchMode || loading}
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

          <button
            type="button"
            onClick={resetFilters}
            disabled={loading}
          >
            Reset filters
          </button>

          <button
            type="button"
            onClick={fetchLogs}
            disabled={loading}
          >

            <RefreshCw
              size={16}
              className={loading ? "spin" : ""}
            />

            Refresh

          </button>

        </div>

        {isSearchMode && (
          <p className="logs-search-notice">
            Searching for "{activeKeyword}".
            Clear the search to use severity and
            service filters.
          </p>
        )}

        {serviceError && (
          <p role="alert">{serviceError}</p>
        )}

      </article>

      {/* Application logs */}

      <article className="overview-panel">

        <div className="overview-panel-header">

          <h2>Application Logs</h2>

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
              onClick={fetchLogs}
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

            <span>Loading application logs...</span>

          </div>

        ) : logs.length > 0 ? (

          <div
            className="logs-table-wrapper"
            style={{ overflowX: "auto" }}
          >

            <table className="logs-table">

              <thead>

                <tr>
                  <th>Timestamp</th>
                  <th>Level</th>
                  <th>Service</th>
                  <th>Message</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {logs.map((log) => (
                  <tr key={log.id}>

                    <td>
                      {formatDateTime(log.timestamp)}
                    </td>

                    <td>

                      <span
                        className={`log-level log-level-${log.level.toLowerCase()}`}
                      >
                        {log.level}
                      </span>

                    </td>

                    <td>{log.serviceName}</td>

                    <td
                      className="log-message-cell"
                      title={log.message}
                    >
                      {log.message.length > 150
                        ? `${log.message.slice(0, 150)}...`
                        : log.message}
                    </td>

                    <td>

                      <button
                        type="button"
                        onClick={() =>
                          openLogDetails(log.id)
                        }
                        aria-label="View log details"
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
            No matching application logs found.
          </div>

        ) : null}

        {/* Pagination */}

        {!error && totalPages > 0 && (

          <div className="logs-pagination">

            <span>

              Showing{" "}

              {page * PAGE_SIZE + 1}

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

      {/* Right-side log details drawer */}

      <dialog
        ref={drawerRef}
        className="log-details-drawer"
        aria-labelledby="log-drawer-title"
        onCancel={(event) => {
          event.preventDefault();
          closeLogDetails();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeLogDetails();
          }
        }}
      >

        <div className="log-drawer-inner">

          <header className="log-drawer-header">

            <div>

              <h2 id="log-drawer-title">
                Log Details
              </h2>

              <p>
                Inspect individual application events.
              </p>

            </div>

            <button
              type="button"
              className="log-drawer-close"
              onClick={closeLogDetails}
              aria-label="Close log details"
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

                <span>Loading log details...</span>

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

            {selectedLog && (

              <>

                <div className="log-drawer-summary">

                  <span
                    className={`drawer-level drawer-level-${selectedLog.level.toLowerCase()}`}
                  >
                    {selectedLog.level}
                  </span>

                  <h3>
                    {selectedLog.serviceName}
                  </h3>

                  <p>
                    {formatDateTime(
                      selectedLog.timestamp
                    )}
                  </p>

                </div>

                <section className="log-drawer-section">

                  <h3>Event Information</h3>

                  <dl className="log-drawer-fields">

                    <div>
                      <dt>Log ID</dt>
                      <dd>{selectedLog.id}</dd>
                    </div>

                    <div>
                      <dt>Service</dt>
                      <dd>{selectedLog.serviceName}</dd>
                    </div>

                    <div>
                      <dt>Severity</dt>
                      <dd>{selectedLog.level}</dd>
                    </div>

                    <div>
                      <dt>Timestamp</dt>
                      <dd>
                        {formatDateTime(
                          selectedLog.timestamp
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Received At</dt>
                      <dd>
                        {formatDateTime(
                          selectedLog.receivedAt
                        )}
                      </dd>
                    </div>

                    <div>
                      <dt>Trace ID</dt>
                      <dd>
                        {selectedLog.traceId ||
                          "Not available"}
                      </dd>
                    </div>

                  </dl>

                </section>

                <section className="log-drawer-section">

                  <h3>Log Message</h3>

                  <div className="log-drawer-message">
                    {selectedLog.message}
                  </div>

                </section>

                <section className="log-drawer-section">

                  <h3>Metadata</h3>

                  <pre className="log-drawer-metadata">
                    {JSON.stringify(
                      selectedLog.metadata ?? {},
                      null,
                      2
                    )}
                  </pre>

                </section>

              </>

            )}

          </div>

          <footer className="log-drawer-footer">

            <button
              type="button"
              onClick={closeLogDetails}
            >
              Close
            </button>

          </footer>

        </div>

      </dialog>

    </section>
  );
}
