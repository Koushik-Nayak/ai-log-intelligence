import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  FileText,
  AlertCircle,
  AlertTriangle,
  Radar,
  RefreshCw,
  LoaderCircle,
  ArrowRight,
  Activity,
  Clock,
  Layers,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  getDashboardSummary,
  getLogTrends,
  getRecentIncidents,
} from "../api/dashboardApi";

const metrics = [
  {
    label: "Total logs",
    key: "totalLogs",
    icon: FileText,
    color: "#635bdb",
    background: "#eeecfc",
    description: "Across monitored services",
    path: "/logs",
  },
  {
    label: "Error events",
    key: "errorLogs",
    icon: AlertCircle,
    color: "#c33d4c",
    background: "#fff0f1",
    description: "Recorded application errors",
    path: "/logs",
  },
  {
    label: "Open incidents",
    key: "openIncidents",
    icon: AlertTriangle,
    color: "#a66a12",
    background: "#fff7e7",
    description: "Awaiting investigation",
    path: "/incidents",
  },
  {
    label: "Detected anomalies",
    key: "detectedAnomalies",
    icon: Radar,
    color: "#3766bc",
    background: "#edf3fc",
    description: "Identified by ML detection",
    path: "/anomalies",
  },
];

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString("en-IN");
}

function formatChartTime(timestamp) {
  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatAxisTime(timestamp) {
  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    hour12: false,
  });
}

function formatDateTime(timestamp) {
  if (!timestamp) return "—";

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const tooltipStyle = {
  backgroundColor: "#ffffff",
  border: "1px solid #e2e4e9",
  borderRadius: "8px",
  fontSize: "12px",
  boxShadow: "0 4px 16px rgba(24, 27, 34, 0.08)",
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [logTrends, setLogTrends] = useState([]);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [summaryData, trendData, incidentData] =
        await Promise.all([
          getDashboardSummary(),
          getLogTrends(),
          getRecentIncidents(),
        ]);

      setSummary(summaryData);
      setLogTrends(trendData);
      setRecentIncidents(incidentData);
      setLastUpdated(new Date());
    } catch (err) {
      if (!err.response) {
        setError("Unable to connect to the backend server.");
      } else {
        setError(
          "Unable to load dashboard data. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const distributionData = summary
    ? [
        {
          name: "INFO",
          value: summary.infoLogs,
          color: "#635bdb",
        },
        {
          name: "WARN",
          value: summary.warningLogs,
          color: "#d4a04b",
        },
        {
          name: "ERROR",
          value: summary.errorLogs,
          color: "#d66b76",
        },
        {
          name: "DEBUG",
          value: summary.debugLogs,
          color: "#a0a6b2",
        },
      ]
    : [];

  const errorRate =
    summary && summary.totalLogs > 0
      ? ((summary.errorLogs / summary.totalLogs) * 100).toFixed(1)
      : "0.0";

  return (
    <section className="overview-page">

      {/* Page heading */}

      <div className="overview-heading">
        <div className="overview-heading-content">
          <div className="overview-eyebrow">
            <Activity size={14} />
            OBSERVABILITY WORKSPACE
          </div>

          <h1>System overview</h1>

          <p>
            Monitor application activity, identify anomalies
            and investigate operational incidents.
          </p>
        </div>

        <div className="overview-actions">
          {lastUpdated && (
            <span className="overview-last-updated">
              <Clock size={13} />
              Updated{" "}
              {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })}
            </span>
          )}

          <button
            type="button"
            className="overview-refresh-button"
            onClick={fetchDashboard}
            disabled={loading}
          >
            <RefreshCw
              size={15}
              className={loading ? "spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Error state */}

      {error && (
        <div className="overview-error" role="alert">
          <AlertCircle size={19} />

          <span>
            {error}
            {summary && " Showing previously loaded data."}
          </span>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
          >
            Retry
          </button>
        </div>
      )}

      {loading && !summary && (
        <div className="overview-loading">
          <LoaderCircle size={22} className="spin" />
          <span>Loading dashboard data...</span>
        </div>
      )}

      {/* Workspace summary */}

      <div className="overview-workspace-strip">

        <div className="workspace-strip-item">
          <Layers size={17} />

          <span>Registered services</span>

          <strong>
            {summary ? formatNumber(summary.totalServices) : "—"}
          </strong>
        </div>

        <div className="workspace-strip-item">
          <Activity size={17} />

          <span>All-time error rate</span>

          <strong>
            {summary && summary.totalLogs > 0
              ? `${errorRate}%`
              : "—"}
          </strong>
        </div>

        <div className="workspace-strip-item">
          <AlertTriangle size={17} />

          <span>Under investigation</span>

          <strong>
            {summary
              ? formatNumber(summary.investigatingIncidents)
              : "—"}
          </strong>
        </div>

      </div>

      {/* Primary metrics */}

      <div className="overview-metrics">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article
              key={metric.key}
              className="overview-metric-card"
            >
              <div className="metric-card-header">

                <span>{metric.label}</span>

                <div
                  className="metric-icon"
                  style={{
                    color: metric.color,
                    background: metric.background,
                  }}
                >
                  <Icon size={19} strokeWidth={1.8} />
                </div>

              </div>

              <h2>
                {summary
                  ? formatNumber(summary[metric.key])
                  : "—"}
              </h2>

              <p>{metric.description}</p>

              <Link
                to={metric.path}
                className="metric-card-link"
              >
                View details
                <ArrowRight size={13} />
              </Link>
            </article>
          );
        })}
      </div>

      {/* Charts */}

      <div className="overview-charts">

        <article className="overview-panel activity-panel">

          <div className="overview-panel-header">
            <div>
              <h2>Log activity</h2>
              <p>Hourly application log volume</p>
            </div>

            <span className="chart-period">
              Last 48 hours
            </span>
          </div>

          <div className="chart-series-legend">
            <span>
              <i style={{ background: "#635bdb" }} />
              Total logs
            </span>

            <span>
              <i style={{ background: "#d66b76" }} />
              Error logs
            </span>
          </div>

          {logTrends.length > 0 ? (
            <div
              className="overview-chart-container"
              style={{
                width: "100%",
                height: 290,
                minWidth: 0,
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={logTrends}
                  margin={{
                    top: 12,
                    right: 10,
                    left: -15,
                    bottom: 8,
                  }}
                >
                  <CartesianGrid
                    stroke="#eceef2"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={formatAxisTime}
                    tick={{
                      fontSize: 10,
                      fill: "#717786",
                    }}
                    minTickGap={45}
                    tickLine={false}
                    axisLine={{ stroke: "#e2e4e9" }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fontSize: 11,
                      fill: "#717786",
                    }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    labelFormatter={formatChartTime}
                    contentStyle={tooltipStyle}
                  />

                  <Area
                    type="linear"
                    dataKey="totalLogs"
                    name="Total logs"
                    stroke="#635bdb"
                    strokeWidth={2}
                    fill="#635bdb"
                    fillOpacity={0.09}
                    isAnimationActive={false}
                  />

                  <Area
                    type="linear"
                    dataKey="errorLogs"
                    name="Error logs"
                    stroke="#d66b76"
                    strokeWidth={2}
                    fill="#d66b76"
                    fillOpacity={0.07}
                    isAnimationActive={false}
                  />

                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="overview-placeholder">
              {loading
                ? "Loading log activity..."
                : "No log activity data available."}
            </div>
          )}

        </article>

        {/* Severity distribution */}

        <article className="overview-panel distribution-panel">

          <div className="overview-panel-header">
            <div>
              <h2>Log distribution</h2>
              <p>All-time severity breakdown</p>
            </div>
          </div>

          {summary && summary.totalLogs > 0 ? (
            <>
              <div className="distribution-chart">

                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="66%"
                      outerRadius="91%"
                      paddingAngle={1}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {distributionData.map((item) => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />

                  </PieChart>
                </ResponsiveContainer>

                <div className="distribution-center">
                  <strong>
                    {formatNumber(summary.totalLogs)}
                  </strong>
                  <span>Total logs</span>
                </div>

              </div>

              <div className="overview-distribution">

                {distributionData.map((item) => (
                  <div
                    key={item.name}
                    className="distribution-item"
                  >
                    <span className="distribution-name">
                      <i style={{ background: item.color }} />
                      {item.name}
                    </span>

                    <strong>
                      {formatNumber(item.value)}
                    </strong>

                    <span className="distribution-percentage">
                      {(
                        (item.value / summary.totalLogs) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>
                ))}

              </div>
            </>
          ) : (
            <div className="overview-placeholder">
              {loading
                ? "Loading log distribution..."
                : "No logs available."}
            </div>
          )}

        </article>

      </div>

      {/* Recent incidents */}

      <article className="overview-panel recent-incidents-panel">

        <div className="overview-panel-header">
          <div>
            <h2>Recent incidents</h2>
            <p>
              Latest detected incidents across monitored services
            </p>
          </div>

          <Link
            to="/incidents"
            className="overview-view-all"
          >
            View all incidents
            <ArrowRight size={15} />
          </Link>
        </div>

        {recentIncidents.length > 0 ? (
          <div className="overview-table-wrapper">

            <table className="overview-incidents-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Logs</th>
                  <th>Last seen</th>
                </tr>
              </thead>

              <tbody>
                {recentIncidents.map((incident) => (
                  <tr key={incident.id}>

                    <td>
                      <div className="incident-table-title">
                        <AlertTriangle size={16} />
                        <span>{incident.title}</span>
                      </div>
                    </td>

                    <td>{incident.serviceName}</td>

                    <td>
                      <span
                        className={`severity-badge severity-${incident.severity.toLowerCase()}`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge status-${incident.status.toLowerCase()}`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td className="table-number">
                      {formatNumber(incident.logCount)}
                    </td>

                    <td className="table-timestamp">
                      {formatDateTime(incident.lastSeen)}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        ) : (
          <div className="overview-placeholder">
            {loading
              ? "Loading recent incidents..."
              : error
                ? "Recent incidents could not be loaded."
                : "No incidents have been detected."}
          </div>
        )}

      </article>

      <footer className="overview-footer">
        <span>Log Intelligence Platform</span>
        <span>Application monitoring & incident intelligence</span>
      </footer>

    </section>
  );
}
import "../styles/overview.css";
