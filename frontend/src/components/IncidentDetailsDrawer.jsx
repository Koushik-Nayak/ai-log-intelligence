import { useState, useEffect, useRef } from "react";

import { useNavigate } from "react-router-dom";

import {
  X,
  AlertCircle,
  LoaderCircle,
  AlertTriangle,
  BrainCircuit,
} from "lucide-react";

import { getIncidentById } from "../api/incidentApi";

import IncidentAssociatedLogs from "./IncidentAssociatedLogs";
import IncidentStatusManager from "./IncidentStatusManager";

import "../styles/logs.css";

function formatDateTime(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export default function IncidentDetailsDrawer({
  incidentId,
  onClose,
  onIncidentUpdated,
}) {
  const navigate = useNavigate();

  const dialogRef = useRef(null);
  const activeIncidentRef = useRef(null);

  const [incident, setIncident] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    activeIncidentRef.current = incidentId;

    return () => {
      activeIncidentRef.current = null;
    };
  }, [incidentId]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!incidentId) {
      if (dialog.open) {
        dialog.close();
      }

      return;
    }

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
  }, [incidentId]);

  useEffect(() => {
    let active = true;

    if (!incidentId) {
      setIncident(null);
      setError("");
      setLoading(false);

      return;
    }

    async function loadIncident() {
      setLoading(true);
      setIncident(null);
      setError("");

      try {
        const data = await getIncidentById(
          incidentId
        );

        if (active) {
          setIncident(data);
        }
      } catch (err) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 404) {
          setError("Incident not found.");
        } else if (status === 401) {
          setError(
            "Your session has expired. Please log in again."
          );
        } else if (status === 403) {
          setError(
            "You do not have permission to view this incident."
          );
        } else if (err.request && !err.response) {
          setError(
            "Unable to connect to the backend."
          );
        } else {
          setError(
            "Unable to retrieve incident details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadIncident();

    return () => {
      active = false;
    };
  }, [incidentId]);

  function handleStatusUpdated(updatedIncident) {
    if (
      updatedIncident.id ===
      activeIncidentRef.current
    ) {
      setIncident(updatedIncident);
    }

    onIncidentUpdated?.(updatedIncident);
  }

  function handleInvestigateIncident() {
    if (
      !incident ||
      incident.id !== incidentId
    ) {
      return;
    }

    const params = new URLSearchParams({
      incidentId: incident.id,
    });

    onClose();

    navigate(
      `/investigation?${params.toString()}`
    );
  }

  return (
    <dialog
      ref={dialogRef}
      className="log-details-drawer"
      aria-labelledby="incident-drawer-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="log-drawer-inner">

        {/* Drawer header */}

        <div className="log-drawer-header">
          <div>
            <h2 id="incident-drawer-title">
              Incident Details
            </h2>

            <p>
              Review incident information and evidence.
            </p>
          </div>

          <button
            type="button"
            className="log-drawer-close"
            onClick={onClose}
            aria-label="Close incident details"
          >
            <X size={22} />
          </button>
        </div>

        {/* Drawer body */}

        <div className="log-drawer-body">

          {loading && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <LoaderCircle
                size={22}
                className="spin"
              />

              Loading incident details...
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: "#dc2626",
              }}
            >
              <AlertCircle size={22} />

              {error}
            </div>
          )}

          {!loading &&
            !error &&
            incident &&
            incident.id === incidentId && (
              <>

                {/* Incident summary */}

                <div className="log-drawer-summary">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <AlertTriangle size={24} />

                    <h3>{incident.title}</h3>
                  </div>

                  <p>{incident.serviceName}</p>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      marginTop: "12px",
                    }}
                  >
                    <span
                      className={`severity-badge severity-${incident.severity.toLowerCase()}`}
                    >
                      {incident.severity}
                    </span>

                    <span
                      className={`status-badge status-${incident.status.toLowerCase()}`}
                    >
                      {incident.status}
                    </span>
                  </div>
                </div>

                {/* Incident description */}

                <section className="log-drawer-section">
                  <h3>Description</h3>

                  <p>
                    {incident.description}
                  </p>
                </section>

                {/* AI investigation navigation */}

                <section className="log-drawer-section">
                  <h3>AI Investigation</h3>

                  <p>
                    Review retrieved evidence, historical
                    logs and saved investigation reports
                    for this incident.
                  </p>

                  <button
                    type="button"
                    className="primary-button"
                    onClick={
                      handleInvestigateIncident
                    }
                    style={{
                      marginTop: "12px",
                    }}
                  >
                    <BrainCircuit size={18} />

                    Investigate Incident
                  </button>
                </section>

                {/* Status management */}

                <IncidentStatusManager
                  key={incident.id}
                  incident={incident}
                  onStatusUpdated={
                    handleStatusUpdated
                  }
                />

                {/* Incident information */}

                <section className="log-drawer-section">
                  <h3>Incident Information</h3>

                  <dl>
                    <dt>Incident ID</dt>
                    <dd
                      style={{
                        overflowWrap: "anywhere",
                      }}
                    >
                      {incident.id}
                    </dd>

                    <dt>Service</dt>
                    <dd>
                      {incident.serviceName}
                    </dd>

                    <dt>Severity</dt>
                    <dd>{incident.severity}</dd>

                    <dt>Status</dt>
                    <dd>{incident.status}</dd>

                    <dt>Associated Logs</dt>
                    <dd>{incident.logCount}</dd>
                  </dl>
                </section>

                {/* Timeline */}

                <section className="log-drawer-section">
                  <h3>Incident Timeline</h3>

                  <dl>
                    <dt>First Seen</dt>
                    <dd>
                      {formatDateTime(
                        incident.firstSeen
                      )}
                    </dd>

                    <dt>Last Seen</dt>
                    <dd>
                      {formatDateTime(
                        incident.lastSeen
                      )}
                    </dd>

                    <dt>Created At</dt>
                    <dd>
                      {formatDateTime(
                        incident.createdAt
                      )}
                    </dd>

                    <dt>Resolved At</dt>
                    <dd>
                      {incident.resolvedAt
                        ? formatDateTime(
                            incident.resolvedAt
                          )
                        : "Not resolved"}
                    </dd>
                  </dl>
                </section>

                {/* Detection information */}

                <section className="log-drawer-section">
                  <h3>Detection Information</h3>

                  <p>
                    This incident was identified by
                    correlating related application logs
                    during an abnormal activity window.
                    The detected pattern does not establish
                    a confirmed root cause.
                  </p>
                </section>

                {/* Associated logs */}

                <IncidentAssociatedLogs
                  key={incident.id}
                  incidentId={incident.id}
                />
              </>
            )}
        </div>

        {/* Drawer footer */}

        <div className="log-drawer-footer">
          <button
            type="button"
            className="primary-button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}