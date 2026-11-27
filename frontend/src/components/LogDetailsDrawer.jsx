
import { useEffect, useRef, useState } from "react";

import {
  X,
  FileText,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { getLogById } from "../api/logApi";

import "../styles/logs.css";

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

export default function LogDetailsDrawer({
  logId,
  onClose,
}) {
  const dialogRef = useRef(null);

  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (logId) {
      if (!dialog.open) {
        dialog.showModal();
      }

      const previousOverflow =
        document.body.style.overflow;

      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow =
          previousOverflow;

        if (dialog.open) {
          dialog.close();
        }
      };
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [logId]);

  useEffect(() => {
    let active = true;

    setLog(null);
    setError("");
    setLoading(true);

    if (!logId) {
      return;
    }

    async function fetchLogDetails() {
      try {
        const data = await getLogById(logId);

        if (active) {
          setLog(data);
        }
      } catch (err) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 404) {
          setError("The requested log was not found.");
        } else if (status === 401) {
          setError(
            "Your session has expired. Please sign in again."
          );
        } else if (status === 403) {
          setError(
            "You do not have permission to view this log."
          );
        } else if (err.request && !err.response) {
          setError(
            "Unable to connect to the backend server."
          );
        } else {
          setError("Unable to retrieve log details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchLogDetails();

    return () => {
      active = false;
    };
  }, [logId]);

  return (
    <dialog
      ref={dialogRef}
      className="log-details-drawer"
      aria-labelledby="semantic-log-drawer-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >

      <div className="log-drawer-inner">

        {/* Drawer header */}

        <header className="log-drawer-header">

          <div>

            <h2 id="semantic-log-drawer-title">
              Log Details
            </h2>

            <p>
              Complete application event information
            </p>

          </div>

          <button
            type="button"
            className="log-drawer-close"
            onClick={onClose}
            aria-label="Close log details"
          >
            <X size={22} />
          </button>

        </header>

        {/* Drawer body */}

        <div className="log-drawer-body">

          {loading && (

            <div className="overview-loading">

              <LoaderCircle
                size={26}
                className="spin"
              />

              <span>Loading log details...</span>

            </div>

          )}

          {!loading && error && (

            <div
              className="overview-error"
              role="alert"
            >

              <AlertCircle size={20} />

              <span>{error}</span>

            </div>

          )}

          {!loading &&
            !error &&
            log &&
            log.id === logId && (

            <>

              {/* Log summary */}

              <div className="log-drawer-summary">

                <FileText size={24} />

                <span
                  className={
                    `drawer-level drawer-level-${log.level.toLowerCase()}`
                  }
                >
                  {log.level}
                </span>

                <h3>{log.serviceName}</h3>

                <p>
                  {formatDateTime(log.timestamp)}
                </p>

              </div>

              {/* Event information */}

              <section className="log-drawer-section">

                <h3>Event Information</h3>

                <dl className="log-drawer-fields">

                  <div>
                    <dt>Log ID</dt>
                    <dd>{log.id}</dd>
                  </div>

                  <div>
                    <dt>Service</dt>
                    <dd>{log.serviceName}</dd>
                  </div>

                  <div>
                    <dt>Service ID</dt>
                    <dd>{log.serviceId}</dd>
                  </div>

                  <div>
                    <dt>Severity</dt>
                    <dd>{log.level}</dd>
                  </div>

                  <div>
                    <dt>Timestamp</dt>
                    <dd>
                      {formatDateTime(log.timestamp)}
                    </dd>
                  </div>

                  <div>
                    <dt>Received At</dt>
                    <dd>
                      {formatDateTime(log.receivedAt)}
                    </dd>
                  </div>

                  <div>
                    <dt>Trace ID</dt>
                    <dd>{log.traceId || "Not available"}</dd>
                  </div>

                </dl>

              </section>

              {/* Log message */}

              <section className="log-drawer-section">

                <h3>Log Message</h3>

                <div className="log-drawer-message">
                  {log.message}
                </div>

              </section>

              {/* Metadata */}

              <section className="log-drawer-section">

                <h3>Metadata</h3>

                {log.metadata != null ? (

                  <pre className="log-drawer-metadata">
                    {JSON.stringify(
                      log.metadata,
                      null,
                      2
                    )}
                  </pre>

                ) : (

                  <p>No metadata available.</p>

                )}

              </section>

            </>

          )}

        </div>

        {/* Drawer footer */}

        <footer className="log-drawer-footer">

          <button
            type="button"
            onClick={onClose}
          >
            Close
          </button>

        </footer>

      </div>

    </dialog>
  );
}
