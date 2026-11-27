import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Clock,
  Cpu,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { generateInvestigation } from "../api/investigationApi";

const LLM_MODEL = "openai/gpt-oss-20b";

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

export function InvestigationReportDetails({ report }) {
  if (!report) return null;

  const isLlmReport = report.modelName === LLM_MODEL;

  const recommendations = Array.isArray(
    report.recommendations
  )
    ? report.recommendations
    : [];

  const evidence = Array.isArray(report.evidence)
    ? report.evidence
    : [];

  return (
    <div style={{ marginTop: "24px" }}>
      {/* Report information */}

      <div
        style={{
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Cpu size={20} />

          <strong>
            {isLlmReport
              ? "LLM-Generated Investigation"
              : "Local Investigation"}
          </strong>
        </div>

        <dl>
          <dt>Model Used</dt>
          <dd>{report.modelName}</dd>

          <dt>Report ID</dt>
          <dd style={{ overflowWrap: "anywhere" }}>
            {report.id}
          </dd>

          <dt>Generated At</dt>
          <dd>
            {formatDateTime(report.createdAt)}
          </dd>
        </dl>
      </div>

      {/* Possible root cause */}

      <div style={{ marginTop: "24px" }}>
        <h3>Possible Root Cause</h3>

        <p
          style={{
            whiteSpace: "pre-wrap",
            lineHeight: "1.7",
          }}
        >
          {report.possibleCause ||
            "No possible cause provided."}
        </p>
      </div>

      {/* Recommendations */}

      <div style={{ marginTop: "24px" }}>
        <h3>Recommended Actions</h3>

        {recommendations.length === 0 ? (
          <p>No recommendations available.</p>
        ) : (
          recommendations.map((item, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "14px",
                marginTop: "10px",
              }}
            >
              <strong>{index + 1}.</strong>

              <span
                style={{
                  lineHeight: "1.6",
                  overflowWrap: "anywhere",
                }}
              >
                {item}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Supporting evidence */}

      <div style={{ marginTop: "24px" }}>
        <h3>Supporting Evidence ({evidence.length})</h3>

        {evidence.length === 0 ? (
          <p>No supporting evidence available.</p>
        ) : (
          evidence.map((item, index) => (
            <article
              key={`${item.logId || "evidence"}-${index}`}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "16px",
                marginTop: "12px",
              }}
            >
              {typeof item === "string" ? (
                <p style={{ overflowWrap: "anywhere" }}>
                  {item}
                </p>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    <FileText size={18} />

                    <strong>Evidence #{index + 1}</strong>

                    {item.level && (
                      <span
                        className={`severity-badge severity-${item.level.toLowerCase()}`}
                      >
                        {item.level}
                      </span>
                    )}
                  </div>

                  <p style={{ marginTop: "12px" }}>
                    {item.message ||
                      "Evidence message unavailable."}
                  </p>

                  {item.source && (
                    <p>
                      Source:{" "}
                      <strong>
                        {item.source === "INCIDENT_LOG"
                          ? "Direct Incident Log"
                          : item.source === "HISTORICAL_LOG"
                            ? "Historical Log"
                            : item.source}
                      </strong>
                    </p>
                  )}

                  {item.timestamp && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Clock size={16} />

                      {formatDateTime(item.timestamp)}
                    </div>
                  )}

                  {Number.isFinite(item.similarity) && (
                    <p>
                      Similarity:{" "}
                      <strong>
                        {item.similarity.toFixed(4)}
                      </strong>
                    </p>
                  )}

                  {item.logId && (
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#64748b",
                        overflowWrap: "anywhere",
                      }}
                    >
                      Log ID: {item.logId}
                    </p>
                  )}
                </>
              )}
            </article>
          ))
        )}
      </div>

      {/* Safety notice */}

      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "12px",
          background: "#fffbeb",
          border: "1px solid #fde68a",
          borderRadius: "8px",
          padding: "16px",
          marginTop: "24px",
          color: "#92400e",
        }}
      >
        <AlertCircle
          size={22}
          style={{ flexShrink: 0 }}
        />

        <div>
          <strong>Human verification required</strong>

          <p>
            Investigation reports contain possible causes
            and suggested actions, not confirmed diagnoses.
            Verify all recommendations before making changes
            to databases, servers or production systems.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function InvestigationReport({
  incidentId,
  onReportGenerated,
}) {
  const { isAdmin } = useAuth();

  const [mode, setMode] = useState("llm");
  const [report, setReport] = useState(null);
  const [requestedMode, setRequestedMode] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const requestRef = useRef(0);

  useEffect(() => {
    requestRef.current += 1;

    setReport(null);
    setRequestedMode("");
    setGenerating(false);
    setError("");

    return () => {
      requestRef.current += 1;
    };
  }, [incidentId]);

  async function handleGenerate() {
    if (!isAdmin || !incidentId || generating) {
      return;
    }

    const requestId = ++requestRef.current;
    const selectedMode = mode;

    setGenerating(true);
    setError("");
    setReport(null);
    setRequestedMode(selectedMode);

    try {
      const data = await generateInvestigation(
        incidentId,
        selectedMode
      );

      if (requestId !== requestRef.current) return;

      if (
        !data ||
        !data.id ||
        data.incidentId !== incidentId ||
        !data.modelName
      ) {
        throw new Error("Invalid investigation response");
      }

      setReport(data);

      onReportGenerated?.(data);
    } catch (err) {
      if (requestId !== requestRef.current) return;

      const status = err.response?.status;

      if (status === 400) {
        setError(
          "Invalid investigation request."
        );
      } else if (status === 401) {
        setError(
          "Your session has expired. Please log in again."
        );
      } else if (status === 403) {
        setError(
          "Only administrators can generate investigation reports."
        );
      } else if (status === 404) {
        setError(
          "The selected incident was not found."
        );
      } else if (status === 429) {
        setError(
          "Request limit reached. Please try again later."
        );
      } else if (status === 503) {
        setError(
          "The AI service is currently unavailable."
        );
      } else if (status === 502) {
        setError(
          "The AI service returned an invalid response."
        );
      } else if (err.request && !err.response) {
        setError(
          "The request timed out or the backend is unavailable. Check investigation history before retrying."
        );
      } else {
        setError(
          "Unable to generate the investigation report."
        );
      }
    } finally {
      if (requestId === requestRef.current) {
        setGenerating(false);
      }
    }
  }

  const usedLocalFallback =
    report &&
    requestedMode === "llm" &&
    report.modelName !== LLM_MODEL;

  return (
    <div className="overview-panel">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <BrainCircuit size={24} />
        <h2>AI Investigation Report</h2>
      </div>

      {!isAdmin ? (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            marginTop: "16px",
          }}
        >
          <ShieldCheck size={22} />

          <p>
            Only administrators can generate new
            investigation reports. Workspace users
            can review evidence and saved reports.
          </p>
        </div>
      ) : (
        <>
          <p>
            Generate an investigation report using
            retrieved incident evidence and historical logs.
          </p>

          <div className="form-group">
            <label htmlFor="investigation-mode">
              Investigation Mode
            </label>

            <select
              id="investigation-mode"
              value={mode}
              onChange={(event) =>
                setMode(event.target.value)
              }
              disabled={generating}
            >
              <option value="llm">
                AI-Powered Investigation (RAG + LLM)
              </option>

              <option value="local">
                Local Rule-Based Investigation
              </option>
            </select>
          </div>

          <p
            style={{
              fontSize: "13px",
              color: "#64748b",
            }}
          >
            {mode === "llm"
              ? "Uses the configured Groq LLM with retrieved evidence. A local report may be returned if LLM generation fails."
              : "Uses the local rule-based engine without calling the external LLM."}
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={handleGenerate}
            disabled={generating || !incidentId}
          >
            {generating ? (
              <LoaderCircle
                size={18}
                className="spin"
              />
            ) : (
              <BrainCircuit size={18} />
            )}

            {generating
              ? "Generating Investigation..."
              : "Generate Investigation"}
          </button>
        </>
      )}

      {generating && (
        <div
          role="status"
          style={{
            padding: "24px 0",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <LoaderCircle
            size={24}
            className="spin"
          />

          <div>
            <strong>
              Analyzing incident evidence...
            </strong>

            <p>
              Retrieving context and generating the
              investigation report. Please wait.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            color: "#dc2626",
            marginTop: "16px",
          }}
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {report && (
        <>
          <div
            role="status"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "#15803d",
              marginTop: "20px",
            }}
          >
            <CheckCircle2 size={20} />

            Investigation report generated and saved.
          </div>

          {usedLocalFallback && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                background: "#fffbeb",
                border: "1px solid #fde68a",
                borderRadius: "8px",
                padding: "14px",
                marginTop: "16px",
                color: "#92400e",
              }}
            >
              <AlertCircle
                size={20}
                style={{ flexShrink: 0 }}
              />

              <span>
                LLM mode was requested, but the backend
                returned a local investigation report.
                This report was not generated by Groq.
              </span>
            </div>
          )}

          <InvestigationReportDetails
            report={report}
          />
        </>
      )}
    </div>
  );
}