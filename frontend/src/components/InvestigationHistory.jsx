import { useEffect, useRef, useState } from "react";

import {
  History,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  FileText,
  Clock,
} from "lucide-react";

import { getInvestigationHistory } from "../api/investigationApi";

import {
  InvestigationReportDetails,
} from "./InvestigationReport";

const PAGE_SIZE = 5;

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

function InvestigationHistoryContent({
  incidentId,
  refreshVersion = 0,
}) {
  const [reports, setReports] = useState([]);

  const [page, setPage] = useState(0);

  const [totalPages, setTotalPages] = useState(0);

  const [totalElements, setTotalElements] =
    useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [expandedReportId, setExpandedReportId] =
    useState(null);

  const [manualRefresh, setManualRefresh] =
    useState(0);

  const requestRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestRef.current;

    async function loadHistory() {
      setLoading(true);
      setError("");

      try {
        const data = await getInvestigationHistory(
          incidentId,
          {
            page,
            size: PAGE_SIZE,
          }
        );

        if (requestId !== requestRef.current) {
          return;
        }

        if (!data || !Array.isArray(data.content)) {
          throw new Error(
            "Invalid investigation history response"
          );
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

        setReports(data.content);

        setTotalPages(data.totalPages || 0);

        setTotalElements(data.totalElements || 0);

        setExpandedReportId((currentId) =>
          data.content.some(
            (report) => report.id === currentId
          )
            ? currentId
            : null
        );

      } catch (err) {
        if (requestId !== requestRef.current) {
          return;
        }

        setReports([]);
        setTotalPages(0);
        setTotalElements(0);
        setExpandedReportId(null);

        const status = err.response?.status;

        if (status === 404) {
          setError(
            "The selected incident was not found."
          );
        } else if (status === 401) {
          setError(
            "Your session has expired. Please log in again."
          );
        } else if (status === 403) {
          setError(
            "You do not have permission to view investigation history."
          );
        } else if (err.request && !err.response) {
          setError(
            "Unable to connect to the backend."
          );
        } else {
          setError(
            "Unable to retrieve investigation history."
          );
        }
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      requestRef.current += 1;
    };

  }, [
    incidentId,
    page,
    refreshVersion,
    manualRefresh,
  ]);

  function handleRefresh() {
    setExpandedReportId(null);
    setPage(0);

    setManualRefresh(
      (previous) => previous + 1
    );
  }

  function toggleReport(reportId) {
    setExpandedReportId(
      (previous) =>
        previous === reportId
          ? null
          : reportId
    );
  }

  function handlePreviousPage() {
    if (page === 0 || loading) return;

    setExpandedReportId(null);

    setPage((previous) => previous - 1);
  }

  function handleNextPage() {
    if (
      loading ||
      page + 1 >= totalPages
    ) {
      return;
    }

    setExpandedReportId(null);

    setPage((previous) => previous + 1);
  }

  return (
    <div className="overview-panel">

      {/* History heading */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <History size={24} />

          <h2>Investigation History</h2>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleRefresh}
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
        Review previously generated investigation
        reports for this incident.
      </p>

      {!loading && !error && (
        <p
          style={{
            color: "#64748b",
            fontSize: "14px",
          }}
        >
          {totalElements} saved{" "}
          {totalElements === 1
            ? "report"
            : "reports"}
        </p>
      )}

      {/* Loading state */}

      {loading && (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "24px 0",
          }}
        >
          <LoaderCircle
            size={22}
            className="spin"
          />

          Loading investigation history...
        </div>
      )}

      {/* Error state */}

      {!loading && error && (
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

      {/* Empty state */}

      {!loading &&
        !error &&
        reports.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "32px 16px",
              color: "#64748b",
            }}
          >
            <FileText size={36} />

            <h3>No investigation reports yet</h3>

            <p>
              Generated investigation reports will
              appear here.
            </p>
          </div>
        )}

      {/* Saved reports */}

      {!loading &&
        !error &&
        reports.map((report) => {
          const isLlmReport =
            report.modelName === LLM_MODEL;

          const isExpanded =
            expandedReportId === report.id;

          return (
            <article
              key={report.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "16px",
                marginTop: "14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  {isLlmReport ? (
                    <BrainCircuit size={22} />
                  ) : (
                    <FileText size={22} />
                  )}

                  <strong>
                    {isLlmReport
                      ? "LLM-Generated Investigation"
                      : "Local Investigation"}
                  </strong>
                </div>

                <span
                  style={{
                    background: isLlmReport
                      ? "#dbeafe"
                      : "#f1f5f9",
                    color: isLlmReport
                      ? "#1d4ed8"
                      : "#475569",
                    borderRadius: "6px",
                    padding: "5px 10px",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {isLlmReport
                    ? "RAG + LLM"
                    : "LOCAL ENGINE"}
                </span>
              </div>

              <p
                style={{
                  color: "#64748b",
                  fontSize: "14px",
                  marginTop: "12px",
                }}
              >
                Model: {report.modelName}
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "#64748b",
                  fontSize: "14px",
                  marginTop: "8px",
                }}
              >
                <Clock size={16} />

                {formatDateTime(report.createdAt)}
              </div>

              {!isExpanded && (
                <p
                  style={{
                    marginTop: "14px",
                    overflowWrap: "anywhere",
                  }}
                >
                  {report.possibleCause?.length > 220
                    ? `${report.possibleCause.slice(
                        0,
                        220
                      )}...`
                    : report.possibleCause}
                </p>
              )}

              <button
                type="button"
                className="primary-button"
                aria-expanded={isExpanded}
                aria-controls={`report-${report.id}`}
                onClick={() =>
                  toggleReport(report.id)
                }
                style={{
                  marginTop: "12px",
                }}
              >
                {isExpanded ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}

                {isExpanded
                  ? "Hide Report"
                  : "View Full Report"}
              </button>

              <div
                id={`report-${report.id}`}
                hidden={!isExpanded}
              >
                {isExpanded && (
                  <InvestigationReportDetails
                    report={report}
                  />
                )}
              </div>
            </article>
          );
        })}

      {/* Pagination */}

      {!loading &&
        !error &&
        totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <button
              type="button"
              className="primary-button"
              onClick={handlePreviousPage}
              disabled={page === 0}
            >
              <ChevronLeft size={16} />

              Previous
            </button>

            <span>
              Page {page + 1} of {totalPages}
            </span>

            <button
              type="button"
              className="primary-button"
              onClick={handleNextPage}
              disabled={page + 1 >= totalPages}
            >
              Next

              <ChevronRight size={16} />
            </button>
          </div>
        )}
    </div>
  );
}

export default function InvestigationHistory({
  incidentId,
  refreshVersion = 0,
}) {
  if (!incidentId) return null;

  return (
    <InvestigationHistoryContent
      key={`${incidentId}-${refreshVersion}`}
      incidentId={incidentId}
      refreshVersion={refreshVersion}
    />
  );
}