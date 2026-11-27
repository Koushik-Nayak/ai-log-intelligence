import {
  Activity,
  ArrowRight,
  Database,
  Radar,
  BrainCircuit,
  AlertTriangle,
  Terminal,
} from "lucide-react";

const sampleLogs = [
  {
    time: "10:35:01",
    level: "INFO",
    message: "Application request received",
  },
  {
    time: "10:35:02",
    level: "WARN",
    message: "Database response time increased",
  },
  {
    time: "10:35:03",
    level: "ERROR",
    message: "Database connection timeout",
  },
  {
    time: "10:35:04",
    level: "ERROR",
    message: "Transaction processing failed",
  },
];

const capabilities = [
  {
    icon: Database,
    title: "Collect",
    description: "Centralized application logs",
  },
  {
    icon: Radar,
    title: "Detect",
    description: "ML-based anomaly detection",
  },
  {
    icon: BrainCircuit,
    title: "Investigate",
    description: "Evidence-driven AI analysis",
  },
];

export default function AuthBrandPanel() {
  return (
    <section className="auth-brand-panel">
      <div className="auth-brand">
        <div className="auth-brand-icon">
          <Activity size={25} strokeWidth={2.2} />
        </div>

        <div>
          <span>Log Intelligence</span>
          <small>Observability Platform</small>
        </div>
      </div>

      <div className="auth-brand-content">
        <span className="auth-eyebrow">
          APPLICATION OBSERVABILITY
        </span>

        <h1>
          Understand failures.
          <br />
          <span className="auth-accent-text">
            Investigate with evidence.
          </span>
        </h1>

        <p className="auth-brand-description">
          A unified workspace for application monitoring,
          machine learning-based anomaly detection and
          AI-assisted incident investigation.
        </p>

        <div className="auth-monitor-preview">
          <div className="preview-header">
            <div className="preview-title">
              <Terminal size={17} />
              <span>Application event stream</span>
            </div>

            <span className="preview-label">
              Sample data
            </span>
          </div>

          <div className="auth-terminal">
            <div className="auth-terminal-header">
              <span>Timestamp</span>
              <span>Level</span>
              <span>Event</span>
            </div>

            {sampleLogs.map((log) => (
              <div
                key={log.time}
                className="auth-terminal-row"
              >
                <span className="terminal-time">
                  {log.time}
                </span>

                <span
                  className={`terminal-level terminal-${log.level.toLowerCase()}`}
                >
                  {log.level}
                </span>

                <span className="terminal-message">
                  {log.message}
                </span>
              </div>
            ))}
          </div>

          <div className="preview-incident">
            <div className="preview-incident-icon">
              <AlertTriangle size={19} />
            </div>

            <div className="preview-incident-content">
              <strong>
                Database connectivity incident
              </strong>

              <span>
                Related application errors grouped
                for investigation
              </span>
            </div>

            <span className="preview-severity">
              HIGH
            </span>
          </div>

          <div className="preview-investigation">
            <BrainCircuit size={17} />

            <span>
              Retrieve relevant evidence for AI analysis
            </span>

            <ArrowRight size={15} />
          </div>
        </div>

        <div className="auth-workflow">
          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="auth-workflow-item"
              >
                <Icon size={20} strokeWidth={1.7} />

                <strong>{item.title}</strong>

                <span>{item.description}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="auth-brand-footer">
        <span>
          Engineering for application reliability
        </span>

        <span>v1.0</span>
      </div>
    </section>
  );
}