import { useState, useRef, useEffect } from "react";
import {
  Search,
  BrainCircuit,
  AlertCircle,
  LoaderCircle,
  FileText,
  Clock,
  Server,
  Sparkles,
  X,
  Eye,
} from "lucide-react";

import { semanticSearchLogs } from "../api/semanticSearchApi";
import { getServices } from "../api/serviceApi";
import LogDetailsDrawer from "../components/LogDetailsDrawer";

import "../styles/logs.css";

const exampleQueries = [
  "Database connection failure",
  "Payment transaction failure",
  "Application request failures",
  "Network connectivity issues",
  "Database connection pool capacity",
];

const severityLevels = ["INFO", "WARN", "ERROR", "DEBUG"];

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

function formatSimilarity(value) {
  return Number.isFinite(value)
    ? value.toFixed(4)
    : "Not available";
}

export default function SemanticSearchPage() {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);

  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [level, setLevel] = useState("");
  const [minSimilarity, setMinSimilarity] = useState("");

  const [results, setResults] = useState([]);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [searchedFilters, setSearchedFilters] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [serviceError, setServiceError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const [selectedLogId, setSelectedLogId] = useState(null);

  const requestRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const data = await getServices();

        if (active) {
          setServices(Array.isArray(data) ? data : []);
        }
      } catch {
        if (active) {
          setServiceError(
            "Unable to load services. You can still search across all services."
          );
        }
      }
    }

    loadServices();

    return () => {
      active = false;
      requestRef.current += 1;
    };
  }, []);

  async function executeSearch(searchQuery) {
    if (loading) return;

    const trimmedQuery = searchQuery.trim();

    setError("");

    if (!trimmedQuery) {
      setError("Please enter a search query.");
      return;
    }

    if (trimmedQuery.length > 1000) {
      setError("Search query cannot exceed 1000 characters.");
      return;
    }

    if (minSimilarity !== "") {
      const similarity = Number(minSimilarity);

      if (
        !Number.isFinite(similarity) ||
        similarity < 0 ||
        similarity > 1
      ) {
        setError(
          "Minimum similarity must be between 0 and 1."
        );
        return;
      }
    }

    const filters = {
      serviceId,
      level,
      minSimilarity,
    };

    const requestId = ++requestRef.current;

    setLoading(true);
    setResults([]);
    setHasSearched(false);
    setSearchedQuery(trimmedQuery);
    setSearchedFilters(filters);
    setSelectedLogId(null);

    try {
      const data = await semanticSearchLogs(
        trimmedQuery,
        limit,
        filters
      );

      if (requestId !== requestRef.current) return;

      if (!Array.isArray(data)) {
        throw new Error("Invalid search response");
      }

      setResults(data);
      setHasSearched(true);
    } catch (err) {
      if (requestId !== requestRef.current) return;

      const status = err.response?.status;

      if (status === 400) {
        setError(
          "Invalid search parameters. Please check your query and filters."
        );
      } else if (status === 503) {
        setError(
          "The AI service is currently unavailable. Please try again."
        );
      } else if (status === 502) {
        setError(
          "The AI service returned an invalid response."
        );
      } else if (status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (status === 403) {
        setError("You do not have permission to perform this search.");
      } else if (err.request && !err.response) {
        setError(
          "Unable to connect to the backend. Please check whether it is running."
        );
      } else {
        setError("Semantic search failed. Please try again.");
      }
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    executeSearch(query);
  }

  function handleExample(example) {
    setQuery(example);
    executeSearch(example);
  }

  function handleClear() {
    requestRef.current += 1;

    setQuery("");
    setLimit(10);
    setServiceId("");
    setLevel("");
    setMinSimilarity("");

    setResults([]);
    setSearchedQuery("");
    setSearchedFilters(null);
    setHasSearched(false);
    setLoading(false);
    setError("");
    setSelectedLogId(null);
  }

  function getServiceName(id) {
    const service = services.find((item) => item.id === id);

    return service?.serviceName || id;
  }

  return (
    <section className="semantic-search-page">
      <div className="overview-heading">
        <h1>Semantic Search</h1>
        <p>
          Discover relevant application logs using natural
          language and AI-powered similarity search.
        </p>
      </div>

      {/* Model information */}

      <div className="overview-panel">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <BrainCircuit size={24} />
          <h2>Intelligent Log Search</h2>
        </div>

        <p>
          Search logs based on their semantic meaning rather
          than relying only on exact keyword matches.
        </p>

        <dl>
          <dt>Embedding Model</dt>
          <dd>all-MiniLM-L6-v2</dd>

          <dt>Vector Dimensions</dt>
          <dd>384</dd>

          <dt>Vector Database</dt>
          <dd>PostgreSQL + pgvector</dd>

          <dt>Similarity Metric</dt>
          <dd>Cosine similarity</dd>
        </dl>
      </div>

      {/* Search form */}

      <div className="overview-panel">
        <h2>Search Application Logs</h2>

        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label htmlFor="semantic-query">
              Natural Language Query
            </label>

            <textarea
              id="semantic-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Describe the issue you are looking for..."
              rows={4}
              maxLength={1000}
              required
              disabled={loading}
              style={{
                width: "100%",
                resize: "vertical",
                padding: "12px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                font: "inherit",
              }}
            />

            <small>{query.length}/1000 characters</small>
          </div>

          {/* Search filters */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px",
              marginTop: "20px",
            }}
          >
            <div className="form-group">
              <label htmlFor="semantic-service">
                Application Service
              </label>

              <select
                id="semantic-service"
                value={serviceId}
                onChange={(event) =>
                  setServiceId(event.target.value)
                }
                disabled={loading}
              >
                <option value="">All Services</option>

                {services.map((service) => (
                  <option
                    key={service.id}
                    value={service.id}
                  >
                    {service.serviceName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="semantic-level">
                Log Severity
              </label>

              <select
                id="semantic-level"
                value={level}
                onChange={(event) =>
                  setLevel(event.target.value)
                }
                disabled={loading}
              >
                <option value="">All Severities</option>

                {severityLevels.map((severity) => (
                  <option key={severity} value={severity}>
                    {severity}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="semantic-similarity">
                Minimum Similarity
              </label>

              <input
                id="semantic-similarity"
                type="number"
                min="0"
                max="1"
                step="any"
                placeholder="Optional (0–1)"
                value={minSimilarity}
                onChange={(event) =>
                  setMinSimilarity(event.target.value)
                }
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="semantic-limit">
                Maximum Results
              </label>

              <select
                id="semantic-limit"
                value={limit}
                onChange={(event) =>
                  setLimit(Number(event.target.value))
                }
                disabled={loading}
              >
                {[5, 10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p
            style={{
              fontSize: "13px",
              color: "#64748b",
              marginTop: "12px",
            }}
          >
            Minimum similarity is optional. Higher thresholds
            may exclude relevant logs. Use severity and service
            filters to narrow your search.
          </p>

          {serviceError && (
            <p role="alert" style={{ color: "#b45309" }}>
              {serviceError}
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "16px",
            }}
          >
            <button
              type="submit"
              className="primary-button"
              disabled={loading || !query.trim()}
            >
              {loading ? (
                <LoaderCircle size={18} className="spin" />
              ) : (
                <Search size={18} />
              )}

              {loading ? "Searching..." : "Search Logs"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={handleClear}
            >
              <X size={18} />
              Clear
            </button>
          </div>
        </form>

        {/* Example queries */}

        <div style={{ marginTop: "24px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Sparkles size={18} />
            <strong>Try an example query</strong>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginTop: "12px",
            }}
          >
            {exampleQueries.map((example) => (
              <button
                key={example}
                type="button"
                className="secondary-button"
                disabled={loading}
                onClick={() => handleExample(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search results */}

      <div className="overview-panel" aria-busy={loading}>
        <h2>
          Search Results
          {hasSearched ? ` (${results.length})` : ""}
        </h2>

        {searchedQuery && (
          <p>
            Search query: <strong>{searchedQuery}</strong>
          </p>
        )}

        {searchedFilters && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "16px",
            }}
          >
            {searchedFilters.serviceId && (
              <span className="status-badge">
                Service:{" "}
                {getServiceName(searchedFilters.serviceId)}
              </span>
            )}

            {searchedFilters.level && (
              <span
                className={`severity-badge severity-${searchedFilters.level.toLowerCase()}`}
              >
                {searchedFilters.level}
              </span>
            )}

            {searchedFilters.minSimilarity !== "" && (
              <span className="status-badge">
                Minimum similarity:{" "}
                {searchedFilters.minSimilarity}
              </span>
            )}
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
              padding: "16px 0",
            }}
          >
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {loading && (
          <div
            role="status"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              padding: "40px",
            }}
          >
            <LoaderCircle size={24} className="spin" />
            Searching relevant log embeddings...
          </div>
        )}

        {!loading && !error && !hasSearched && (
          <div style={{ padding: "24px 0" }}>
            <Search size={28} />
            <p>
              Enter a natural language query or select an
              example to discover relevant logs.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          hasSearched &&
          results.length === 0 && (
            <div style={{ padding: "24px 0" }}>
              <Search size={28} />

              <h3>No matching logs found</h3>

              <p>
                Try changing your query, lowering the minimum
                similarity, or removing some filters.
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          hasSearched &&
          results.length > 0 && (
            <>
              <p
                style={{
                  fontSize: "13px",
                  color: "#64748b",
                }}
              >
                Results are ranked by cosine similarity.
                Similarity scores indicate semantic closeness,
                not probability or guaranteed relevance.
              </p>

              {results.map((log, index) => (
                <article
                  key={log.logId}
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
                      <strong>#{index + 1}</strong>

                      <span
                        className={`severity-badge severity-${log.level.toLowerCase()}`}
                      >
                        {log.level}
                      </span>
                    </div>

                    <strong>
                      Similarity:{" "}
                      {formatSimilarity(log.similarity)}
                    </strong>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      marginTop: "16px",
                    }}
                  >
                    <FileText size={18} />
                    <strong>{log.message}</strong>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "12px",
                    }}
                  >
                    <Server size={16} />
                    <span>{log.serviceName}</span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginTop: "8px",
                    }}
                  >
                    <Clock size={16} />

                    <span>
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: "12px",
                      fontSize: "12px",
                      color: "#64748b",
                      overflowWrap: "anywhere",
                    }}
                  >
                    Log ID: {log.logId}
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() =>
                        setSelectedLogId(log.logId)
                      }
                    >
                      <Eye size={16} />
                      View Log Details
                    </button>
                  </div>
                </article>
              ))}
            </>
          )}
      </div>

      {/* Log details drawer */}

      {selectedLogId && (
        <LogDetailsDrawer
          key={selectedLogId}
          logId={selectedLogId}
          onClose={() => setSelectedLogId(null)}
        />
      )}
    </section>
  );
}