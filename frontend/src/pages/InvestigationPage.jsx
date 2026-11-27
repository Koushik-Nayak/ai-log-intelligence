import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import { useSearchParams } from "react-router-dom";

import {
  BrainCircuit,
  AlertCircle,
  LoaderCircle,
  Search,
  FileText,
  Database,
  Clock,
  Server,
} from "lucide-react";

import {
  getIncidents,
  getIncidentById,
} from "../api/incidentApi";

import {
  getInvestigationContext,
} from "../api/investigationApi";

import InvestigationReport from "../components/InvestigationReport";
import InvestigationHistory from "../components/InvestigationHistory";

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

function isValidUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

function EvidenceList({
  evidence = [],
  historical = false,
}) {
  if (evidence.length === 0) {
    return <p>No evidence available.</p>;
  }

  return (
    <div>
      {evidence.map((item, index) => (
        <article
          key={item.logId}
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "16px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <strong>
              Evidence #{index + 1}
            </strong>

            <span
              className={`severity-badge severity-${item.level.toLowerCase()}`}
            >
              {item.level}
            </span>
          </div>

          <p style={{ marginTop: "12px" }}>
            <strong>{item.message}</strong>
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "8px",
            }}
          >
            <Clock size={16} />

            {formatDateTime(item.timestamp)}
          </div>

          {historical &&
            Number.isFinite(item.similarity) && (
              <p style={{ marginTop: "8px" }}>
                Similarity:{" "}
                <strong>
                  {item.similarity.toFixed(4)}
                </strong>
              </p>
            )}

          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              overflowWrap: "anywhere",
              marginTop: "10px",
            }}
          >
            Log ID: {item.logId}
          </p>
        </article>
      ))}
    </div>
  );
}

export default function InvestigationPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const requestedIncidentId = (
    searchParams.get("incidentId") || ""
  ).trim().toLowerCase();

  const [incidents, setIncidents] = useState([]);

  const [incidentId, setIncidentId] = useState("");

  const [context, setContext] = useState(null);

  const [loadingIncidents, setLoadingIncidents] =
    useState(true);

  const [loadingContext, setLoadingContext] =
    useState(false);

  const [incidentError, setIncidentError] =
    useState("");

  const [error, setError] = useState("");

  const [
    historyRefreshVersion,
    setHistoryRefreshVersion,
  ] = useState(0);

  const requestRef = useRef(0);

  const manualSelectionRef = useRef(false);

  const loadInvestigationContext = useCallback(
    async (selectedIncidentId) => {
      if (!selectedIncidentId) return;

      const requestId = ++requestRef.current;

      setLoadingContext(true);
      setContext(null);
      setError("");

      try {
        const data = await getInvestigationContext(
          selectedIncidentId
        );

        if (
          requestId !== requestRef.current
        ) {
          return;
        }

        if (
          !data ||
          data.incidentId !== selectedIncidentId
        ) {
          throw new Error(
            "Invalid investigation context response"
          );
        }

        setContext(data);

      } catch (err) {
        if (
          requestId !== requestRef.current
        ) {
          return;
        }

        const status = err.response?.status;

        if (status === 404) {
          setError(
            "The selected incident was not found."
          );
        } else if (status === 503) {
          setError(
            "The AI service is currently unavailable."
          );
        } else if (status === 502) {
          setError(
            "The AI service returned an invalid response."
          );
        } else if (status === 401) {
          setError(
            "Your session has expired. Please log in again."
          );
        } else if (status === 403) {
          setError(
            "You do not have permission to view this incident."
          );
        } else if (
          err.request &&
          !err.response
        ) {
          setError(
            "Unable to connect to the backend."
          );
        } else {
          setError(
            "Unable to retrieve investigation context."
          );
        }
      } finally {
        if (
          requestId === requestRef.current
        ) {
          setLoadingContext(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    async function loadIncidents() {
      setLoadingIncidents(true);
      setIncidentError("");

      try {
        const data = await getIncidents({
          page: 0,
          size: 100,
        });

        if (!active) return;

        const availableIncidents =
          Array.isArray(data.content)
            ? data.content
            : [];

        setIncidents(availableIncidents);

      } catch {
        if (active) {
          setIncidentError(
            "Unable to load incidents. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoadingIncidents(false);
        }
      }
    }

    loadIncidents();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    // Preserve a manual selection when its
    // previous navigation parameter is removed.

    if (
      !requestedIncidentId &&
      manualSelectionRef.current
    ) {
      manualSelectionRef.current = false;

      return;
    }

    requestRef.current += 1;

    setIncidentId("");
    setContext(null);
    setError("");
    setLoadingContext(false);
    setHistoryRefreshVersion(0);

    if (!requestedIncidentId) {
      return;
    }

    if (!isValidUuid(requestedIncidentId)) {
      setIncidentError(
        "The incident link contains an invalid incident ID."
      );

      return;
    }

    async function initializeLinkedIncident() {
      setLoadingContext(true);
      setIncidentError("");

      try {
        const selectedIncident =
          await getIncidentById(
            requestedIncidentId
          );

        if (!active) return;

        if (
          !selectedIncident ||
          selectedIncident.id !==
            requestedIncidentId
        ) {
          throw new Error(
            "Invalid incident response"
          );
        }

        setIncidents((previous) => {
          const exists = previous.some(
            (item) =>
              item.id === selectedIncident.id
          );

          if (exists) {
            return previous;
          }

          return [
            selectedIncident,
            ...previous,
          ];
        });

        setIncidentId(
          selectedIncident.id
        );

        await loadInvestigationContext(
          selectedIncident.id
        );

      } catch (err) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 404) {
          setIncidentError(
            "The incident from this link was not found."
          );
        } else if (status === 403) {
          setIncidentError(
            "You do not have permission to view this incident."
          );
        } else {
          setIncidentError(
            "Unable to retrieve the incident from this link."
          );
        }

        setLoadingContext(false);
      }
    }

    // Wait until the initial incident list
    // has finished loading.

    if (!loadingIncidents) {
      initializeLinkedIncident();
    }

    return () => {
      active = false;
      requestRef.current += 1;
    };

  }, [
    requestedIncidentId,
    loadingIncidents,
    loadInvestigationContext,
  ]);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
    };
  }, []);

  function handleIncidentChange(event) {
    const selectedId = event.target.value;

    requestRef.current += 1;

    setIncidentId(selectedId);
    setContext(null);
    setError("");
    setIncidentError("");
    setLoadingContext(false);
    setHistoryRefreshVersion(0);

    if (searchParams.has("incidentId")) {
      manualSelectionRef.current = true;

      const nextParams =
        new URLSearchParams(searchParams);

      nextParams.delete("incidentId");

      setSearchParams(nextParams, {
        replace: true,
      });
    }
  }

  async function handleLoadContext() {
    if (
      !incidentId ||
      loadingContext ||
      loadingIncidents
    ) {
      return;
    }

    await loadInvestigationContext(
      incidentId
    );
  }

  function handleReportGenerated(report) {
    if (
      !report ||
      report.incidentId !== incidentId
    ) {
      return;
    }

    setHistoryRefreshVersion(
      (previous) => previous + 1
    );
  }

  return (
    <section className="investigation-page">

      <div className="overview-heading">
        <h1>AI Investigation</h1>

        <p>
          Investigate application incidents using retrieved
          log evidence and AI-powered analysis.
        </p>
      </div>

      {/* RAG information */}

      <div className="overview-panel">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <BrainCircuit size={24} />

          <h2>
            Intelligent Incident Investigation
          </h2>
        </div>

        <p>
          Retrieval-Augmented Generation combines direct
          incident evidence with semantically similar
          historical logs to support incident investigation.
        </p>

        <dl>
          <dt>Retrieval Method</dt>
          <dd>Semantic Vector Search</dd>

          <dt>Embedding Model</dt>
          <dd>all-MiniLM-L6-v2</dd>

          <dt>Vector Database</dt>
          <dd>PostgreSQL + pgvector</dd>

          <dt>Configured LLM</dt>
          <dd>openai/gpt-oss-20b</dd>

          <dt>LLM Provider</dt>
          <dd>Groq</dd>
        </dl>
      </div>

      {/* Incident selection */}

      <div className="overview-panel">
        <h2>Select Incident</h2>

        <p>
          Choose an incident to retrieve its investigation
          context and supporting evidence.
        </p>

        {incidentError && (
          <p
            role="alert"
            style={{ color: "#dc2626" }}
          >
            {incidentError}
          </p>
        )}

        <div className="form-group">
          <label htmlFor="investigation-incident">
            Application Incident
          </label>

          <select
            id="investigation-incident"
            value={incidentId}
            onChange={handleIncidentChange}
            disabled={
              loadingIncidents || loadingContext
            }
          >
            <option value="">
              {loadingIncidents
                ? "Loading incidents..."
                : "Select an incident"}
            </option>

            {incidents.map((incident) => (
              <option
                key={incident.id}
                value={incident.id}
              >
                {incident.title} | {incident.severity} |{" "}
                {incident.status} |{" "}
                {formatDateTime(incident.lastSeen)}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleLoadContext}
          disabled={
            !incidentId ||
            loadingContext ||
            loadingIncidents
          }
        >
          {loadingContext ? (
            <LoaderCircle
              size={18}
              className="spin"
            />
          ) : (
            <Search size={18} />
          )}

          {loadingContext
            ? "Retrieving Evidence..."
            : "Load Investigation Context"}
        </button>

        {error && (
          <div
            role="alert"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#dc2626",
              marginTop: "16px",
            }}
          >
            <AlertCircle size={20} />

            {error}
          </div>
        )}
      </div>

      {/* Incident context */}

      {context &&
        context.incidentId === incidentId && (
          <>
            <div className="overview-panel">
              <h2>Incident Summary</h2>

              <h3>{context.title}</h3>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginTop: "12px",
                }}
              >
                <span
                  className={`severity-badge severity-${context.severity.toLowerCase()}`}
                >
                  {context.severity}
                </span>

                <span
                  className={`status-badge status-${context.status.toLowerCase()}`}
                >
                  {context.status}
                </span>
              </div>

              <p>{context.description}</p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Server size={18} />

                {context.serviceName}
              </div>

              <dl>
                <dt>Total Associated Logs</dt>
                <dd>{context.totalIncidentLogs}</dd>

                <dt>First Seen</dt>
                <dd>
                  {formatDateTime(context.firstSeen)}
                </dd>

                <dt>Last Seen</dt>
                <dd>
                  {formatDateTime(context.lastSeen)}
                </dd>

                <dt>Incident ID</dt>
                <dd
                  style={{
                    overflowWrap: "anywhere",
                  }}
                >
                  {context.incidentId}
                </dd>
              </dl>
            </div>

            {/* Direct evidence */}

            <div className="overview-panel">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <FileText size={22} />

                <h2>
                  Direct Incident Evidence (
                  {context.incidentEvidence?.length || 0})
                </h2>
              </div>

              <p>
                Selected distinct log messages directly
                associated with this incident.
              </p>

              <EvidenceList
                evidence={
                  context.incidentEvidence || []
                }
              />
            </div>

            {/* Historical evidence */}

            <div className="overview-panel">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <Database size={22} />

                <h2>
                  Historical Evidence (
                  {context.historicalEvidence?.length || 0})
                </h2>
              </div>

              <p>
                Earlier logs retrieved using semantic
                similarity from the same application
                service. Similarity does not establish
                a confirmed root cause.
              </p>

              <EvidenceList
                evidence={
                  context.historicalEvidence || []
                }
                historical
              />
            </div>

            {/* AI report generation */}

            <InvestigationReport
              key={context.incidentId}
              incidentId={context.incidentId}
              onReportGenerated={
                handleReportGenerated
              }
            />
          </>
        )}

      {/* Saved investigation history */}

      {incidentId && (
        <InvestigationHistory
          key={incidentId}
          incidentId={incidentId}
          refreshVersion={
            historyRefreshVersion
          }
        />
      )}
    </section>
  );
}