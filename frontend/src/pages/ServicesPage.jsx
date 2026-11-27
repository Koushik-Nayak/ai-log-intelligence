import { useEffect, useRef, useState } from "react";

import {
  Server,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Copy,
  Check,
  Eye,
  X,
  ShieldCheck,
  Plus,
  Pencil,
  CheckCircle2,
} from "lucide-react";

import {
  getServices,
  getServiceById,
} from "../api/serviceApi";

import { useAuth } from "../context/AuthContext";

import ServiceForm from "../components/ServiceForm";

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

function ServiceDetailsDrawer({
  serviceId,
  onClose,
}) {
  const dialogRef = useRef(null);

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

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
  }, []);

  useEffect(() => {
    let active = true;

    async function loadService() {
      setLoading(true);
      setService(null);
      setError("");

      try {
        const data = await getServiceById(
          serviceId
        );

        if (!active) return;

        if (!data || data.id !== serviceId) {
          throw new Error(
            "Invalid service response"
          );
        }

        setService(data);

      } catch (err) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 404) {
          setError("Service not found.");
        } else if (status === 401) {
          setError(
            "Your session has expired."
          );
        } else if (status === 403) {
          setError(
            "You do not have permission to view this service."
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
            "Unable to retrieve service details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadService();

    return () => {
      active = false;
    };
  }, [serviceId]);

  return (
    <dialog
      ref={dialogRef}
      className="log-details-drawer"
      aria-labelledby="service-drawer-title"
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

        <div className="log-drawer-header">
          <div>
            <h2 id="service-drawer-title">
              Service Details
            </h2>

            <p>
              View registered application information.
            </p>
          </div>

          <button
            type="button"
            className="log-drawer-close"
            onClick={onClose}
            aria-label="Close service details"
          >
            <X size={22} />
          </button>
        </div>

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

              Loading service details...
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
              <AlertCircle size={20} />

              {error}
            </div>
          )}

          {!loading &&
            !error &&
            service && (
              <>
                <div className="log-drawer-summary">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <Server size={24} />

                    <h3>
                      {service.serviceName}
                    </h3>
                  </div>

                  <p>
                    Registered application service
                  </p>
                </div>

                <section className="log-drawer-section">
                  <h3>Service Information</h3>

                  <dl>
                    <dt>Service ID</dt>
                    <dd
                      style={{
                        overflowWrap: "anywhere",
                      }}
                    >
                      {service.id}
                    </dd>

                    <dt>Service Name</dt>
                    <dd>
                      {service.serviceName}
                    </dd>

                    <dt>Environment</dt>
                    <dd>
                      {service.environment ||
                        "Not specified"}
                    </dd>

                    <dt>Created At</dt>
                    <dd>
                      {formatDateTime(
                        service.createdAt
                      )}
                    </dd>
                  </dl>
                </section>

                <section className="log-drawer-section">
                  <h3>Description</h3>

                  <p
                    style={{
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {service.description ||
                      "No description provided."}
                  </p>
                </section>

                <section className="log-drawer-section">
                  <h3>Monitoring Information</h3>

                  <p>
                    The service identifier associates
                    incoming application logs with
                    this registered service.
                  </p>

                  <p>
                    Registration alone does not
                    establish that an application
                    is currently sending logs or
                    operating normally.
                  </p>
                </section>
              </>
            )}
        </div>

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

export default function ServicesPage() {
  const { isAdmin } = useAuth();

  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [selectedServiceId, setSelectedServiceId] =
    useState(null);

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const [copiedServiceId, setCopiedServiceId] =
    useState(null);

  const [copyError, setCopyError] =
    useState("");

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingService, setEditingService] =
    useState(null);

  const [loadingEditId, setLoadingEditId] =
    useState(null);

  const [editError, setEditError] =
    useState("");

  const requestRef = useRef(0);
  const editRequestRef = useRef(0);
  const copyTimerRef = useRef(null);

  // Load registered services

  useEffect(() => {
    const requestId = ++requestRef.current;

    async function loadServices() {
      setLoading(true);
      setError("");

      try {
        const data = await getServices();

        if (
          requestId !== requestRef.current
        ) {
          return;
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "Invalid services response"
          );
        }

        setServices(data);

      } catch (err) {
        if (
          requestId !== requestRef.current
        ) {
          return;
        }

        setServices([]);

        const status = err.response?.status;

        if (status === 401) {
          setError(
            "Your session has expired."
          );
        } else if (status === 403) {
          setError(
            "You do not have permission to view services."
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
            "Unable to retrieve registered services."
          );
        }
      } finally {
        if (
          requestId === requestRef.current
        ) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      requestRef.current += 1;
    };

  }, [refreshVersion]);

  useEffect(() => {
    return () => {
      editRequestRef.current += 1;

      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      editRequestRef.current += 1;

      setFormOpen(false);
      setEditingService(null);
      setLoadingEditId(null);
      setEditError("");
    }
  }, [isAdmin]);

  // Refresh service list

  function handleRefresh() {
    setCopyError("");
    setCopiedServiceId(null);
    setEditError("");
    setSuccess("");

    setRefreshVersion(
      (previous) => previous + 1
    );
  }

  // Copy service UUID

  async function handleCopyServiceId(serviceId) {
    setCopyError("");

    try {
      await navigator.clipboard.writeText(
        serviceId
      );

      setCopiedServiceId(serviceId);

      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }

      copyTimerRef.current = setTimeout(() => {
        setCopiedServiceId(null);
      }, 2000);

    } catch {
      setCopyError(
        "Unable to copy automatically. Open service details and copy the ID manually."
      );
    }
  }

  // Open registration form

  function handleRegisterService() {
    if (
      !isAdmin ||
      loadingEditId ||
      formOpen
    ) {
      return;
    }

    setSelectedServiceId(null);
    setEditingService(null);
    setEditError("");
    setSuccess("");
    setFormOpen(true);
  }

  // Retrieve latest service details before editing

  async function handleEditService(serviceId) {
    if (
      !isAdmin ||
      loadingEditId ||
      formOpen
    ) {
      return;
    }

    const requestId =
      ++editRequestRef.current;

    setLoadingEditId(serviceId);
    setEditError("");
    setSuccess("");

    try {
      const data = await getServiceById(
        serviceId
      );

      if (
        requestId !== editRequestRef.current
      ) {
        return;
      }

      if (!data || data.id !== serviceId) {
        throw new Error(
          "Invalid service response"
        );
      }

      setSelectedServiceId(null);
      setEditingService(data);
      setFormOpen(true);

    } catch (err) {
      if (
        requestId !== editRequestRef.current
      ) {
        return;
      }

      const status = err.response?.status;

      if (status === 404) {
        setEditError(
          "The selected service was not found."
        );
      } else if (status === 401) {
        setEditError(
          "Your session has expired."
        );
      } else if (status === 403) {
        setEditError(
          "Only administrators can modify services."
        );
      } else if (
        err.request &&
        !err.response
      ) {
        setEditError(
          "Unable to connect to the backend."
        );
      } else {
        setEditError(
          "Unable to load the service for editing."
        );
      }
    } finally {
      if (
        requestId === editRequestRef.current
      ) {
        setLoadingEditId(null);
      }
    }
  }

  // Close registration or editing form

  function handleCloseForm() {
    setFormOpen(false);
    setEditingService(null);
  }

  // Refresh after successful registration or editing

  function handleServiceSaved(
    savedService,
    operation
  ) {
    setFormOpen(false);
    setEditingService(null);
    setEditError("");

    const serviceName =
      savedService?.serviceName;

    if (operation === "updated") {
      setSuccess(
        serviceName
          ? `${serviceName} updated successfully.`
          : "Service updated successfully."
      );
    } else {
      setSuccess(
        serviceName
          ? `${serviceName} registered successfully.`
          : "Service registered successfully."
      );
    }

    setRefreshVersion(
      (previous) => previous + 1
    );
  }

  return (
    <section className="services-page">

      <div className="overview-heading">
        <h1>Services</h1>

        <p>
          View and manage registered application
          services monitored by the platform.
        </p>
      </div>

      {/* Module information */}

      <div className="overview-panel">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Server size={24} />

          <h2>Application Services</h2>
        </div>

        <p>
          Registered services provide a common
          identifier for application logs, anomaly
          detection, incident correlation and
          AI-powered investigation.
        </p>

        <dl>
          <dt>Total Registered Services</dt>

          <dd>
            {loading || error
              ? "—"
              : services.length}
          </dd>

          <dt>Access Level</dt>

          <dd>
            {isAdmin
              ? "Administrator"
              : "Read-only access"}
          </dd>
        </dl>

        {!isAdmin && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "#64748b",
            }}
          >
            <ShieldCheck size={20} />

            <p>
              Only administrators can register
              or modify application services.
            </p>
          </div>
        )}
      </div>

      {/* Registered services */}

      <div className="overview-panel">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <h2>Registered Services</h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            {isAdmin && (
              <button
                type="button"
                className="primary-button"
                onClick={handleRegisterService}
                disabled={
                  loading ||
                  Boolean(loadingEditId) ||
                  formOpen
                }
              >
                <Plus size={18} />

                Register Service
              </button>
            )}

            <button
              type="button"
              className="primary-button"
              onClick={handleRefresh}
              disabled={
                loading ||
                Boolean(loadingEditId) ||
                formOpen
              }
            >
              <RefreshCw
                size={16}
                className={loading ? "spin" : ""}
              />

              Refresh
            </button>
          </div>
        </div>

        {/* Success notification */}

        {success && (
          <div
            role="status"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "8px",
              padding: "12px",
              color: "#15803d",
              marginTop: "16px",
            }}
          >
            <CheckCircle2
              size={20}
              style={{ flexShrink: 0 }}
            />

            <span style={{ flex: 1 }}>
              {success}
            </span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
              style={{
                border: "none",
                background: "transparent",
                color: "inherit",
                cursor: "pointer",
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {editError && (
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

            {editError}
          </div>
        )}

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

            Loading registered services...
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
              marginTop: "16px",
            }}
          >
            <AlertCircle size={20} />

            {error}
          </div>
        )}

        {copyError && (
          <p
            role="alert"
            style={{
              color: "#dc2626",
              marginTop: "12px",
            }}
          >
            {copyError}
          </p>
        )}

        {!loading &&
          !error &&
          services.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "32px",
                color: "#64748b",
              }}
            >
              <Server size={36} />

              <h3>No registered services</h3>

              <p>
                Registered applications will
                appear here.
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          services.length > 0 && (
            <div
              style={{
                overflowX: "auto",
                marginTop: "16px",
              }}
            >
              <table className="logs-table">
                <thead>
                  <tr>
                    <th>Service Name</th>
                    <th>Environment</th>
                    <th>Service ID</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {services.map((service) => (
                    <tr key={service.id}>
                      <td>
                        <strong>
                          {service.serviceName}
                        </strong>
                      </td>

                      <td>
                        {service.environment ||
                          "Not specified"}
                      </td>

                      <td>
                        <span
                          title={service.id}
                          style={{
                            fontFamily: "monospace",
                            fontSize: "13px",
                          }}
                        >
                          {service.id
                            ? `${service.id.slice(
                                0,
                                8
                              )}...`
                            : "Not available"}
                        </span>
                      </td>

                      <td>
                        {formatDateTime(
                          service.createdAt
                        )}
                      </td>

                      <td>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "8px",
                          }}
                        >
                          <button
                            type="button"
                            className="primary-button"
                            disabled={
                              Boolean(loadingEditId) ||
                              formOpen
                            }
                            onClick={() =>
                              setSelectedServiceId(
                                service.id
                              )
                            }
                          >
                            <Eye size={16} />

                            View
                          </button>

                          <button
                            type="button"
                            className="primary-button"
                            disabled={!service.id}
                            onClick={() =>
                              handleCopyServiceId(
                                service.id
                              )
                            }
                          >
                            {copiedServiceId ===
                            service.id ? (
                              <Check size={16} />
                            ) : (
                              <Copy size={16} />
                            )}

                            {copiedServiceId ===
                            service.id
                              ? "Copied"
                              : "Copy ID"}
                          </button>

                          {/* Administrator-only edit */}

                          {isAdmin && (
                            <button
                              type="button"
                              className="primary-button"
                              disabled={
                                Boolean(loadingEditId) ||
                                formOpen
                              }
                              onClick={() =>
                                handleEditService(
                                  service.id
                                )
                              }
                            >
                              {loadingEditId ===
                              service.id ? (
                                <LoaderCircle
                                  size={16}
                                  className="spin"
                                />
                              ) : (
                                <Pencil size={16} />
                              )}

                              {loadingEditId ===
                              service.id
                                ? "Loading..."
                                : "Edit"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {/* Read-only service details */}

      {selectedServiceId && (
        <ServiceDetailsDrawer
          key={selectedServiceId}
          serviceId={selectedServiceId}
          onClose={() =>
            setSelectedServiceId(null)
          }
        />
      )}

      {/* Administrator registration and editing */}

      {isAdmin && formOpen && (
        <ServiceForm
          key={
            editingService?.id ||
            "new-service"
          }
          service={editingService}
          onClose={handleCloseForm}
          onSuccess={handleServiceSaved}
        />
      )}
    </section>
  );
}