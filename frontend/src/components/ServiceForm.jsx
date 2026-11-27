import { useEffect, useRef, useState } from "react";

import {
  Server,
  X,
  LoaderCircle,
  AlertCircle,
  Save,
  Plus,
} from "lucide-react";

import {
  createService,
  updateService,
} from "../api/serviceApi";

import { useAuth } from "../context/AuthContext";

import "../styles/logs.css";

export default function ServiceForm({
  service = null,
  onClose,
  onSuccess,
}) {
  const { isAdmin } = useAuth();

  const isEditing = Boolean(service?.id);

  const dialogRef = useRef(null);
  const submittingRef = useRef(false);
  const mountedRef = useRef(false);

  const [serviceName, setServiceName] =
    useState(service?.serviceName || "");

  const [environment, setEnvironment] =
    useState(service?.environment || "");

  const [description, setDescription] =
    useState(service?.description || "");

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    mountedRef.current = true;

    const dialog = dialogRef.current;

    if (!dialog || !isAdmin) {
      return () => {
        mountedRef.current = false;
      };
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      mountedRef.current = false;

      document.body.style.overflow =
        previousOverflow;

      if (dialog.open) {
        dialog.close();
      }
    };
  }, [isAdmin]);

  function handleClose() {
    if (submittingRef.current) return;

    onClose?.();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isAdmin || submittingRef.current) {
      return;
    }

    setError("");

    const payload = {
      serviceName: serviceName.trim(),
      environment: environment.trim(),
      description: description.trim(),
    };

    // Frontend validation

    if (!payload.serviceName) {
      setError("Service name is required.");
      return;
    }

    if (payload.serviceName.length > 100) {
      setError(
        "Service name must not exceed 100 characters."
      );
      return;
    }

    if (!payload.environment) {
      setError("Environment is required.");
      return;
    }

    if (payload.environment.length > 50) {
      setError(
        "Environment must not exceed 50 characters."
      );
      return;
    }

    if (payload.description.length > 1000) {
      setError(
        "Description must not exceed 1000 characters."
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    let savedService;

    try {
      if (isEditing) {
        savedService = await updateService(
          service.id,
          payload
        );
      } else {
        savedService = await createService(
          payload
        );
      }

    } catch (err) {
      if (!mountedRef.current) return;

      const status = err.response?.status;

      if (status === 400) {
        setError(
          "Invalid service information. Please check the entered values."
        );
      } else if (status === 409) {
        setError(
          "The service conflicts with an existing record. Check the service name and environment."
        );
      } else if (status === 404) {
        setError(
          "The selected service no longer exists."
        );
      } else if (status === 401) {
        setError(
          "Your session has expired. Please log in again."
        );
      } else if (status === 403) {
        setError(
          "Only administrators can register or modify services."
        );
      } else if (
        err.request &&
        !err.response
      ) {
        setError(
          "Unable to confirm whether the service was saved. Refresh the service list before retrying."
        );
      } else {
        setError(
          "Unable to confirm the operation. Refresh the service list before retrying."
        );
      }

      return;

    } finally {
      submittingRef.current = false;

      if (mountedRef.current) {
        setSubmitting(false);
      }
    }

    if (mountedRef.current) {
      onSuccess?.(
        savedService,
        isEditing ? "updated" : "created"
      );
    }
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      className="log-details-drawer"
      aria-labelledby="service-form-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          handleClose();
        }
      }}
    >
      <form
        className="log-drawer-inner"
        onSubmit={handleSubmit}
      >
        {/* Header */}

        <div className="log-drawer-header">
          <div>
            <h2 id="service-form-title">
              {isEditing
                ? "Edit Service"
                : "Register Service"}
            </h2>

            <p>
              {isEditing
                ? "Update application service information."
                : "Register an application for log monitoring."}
            </p>
          </div>

          <button
            type="button"
            className="log-drawer-close"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close service form"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form body */}

        <div className="log-drawer-body">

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
                Application Service
              </h3>
            </div>

            <p>
              Configure the application identity
              used by the Log Intelligence platform.
            </p>
          </div>

          {isEditing && (
            <section className="log-drawer-section">
              <h3>Service Identifier</h3>

              <p
                style={{
                  fontFamily: "monospace",
                  fontSize: "13px",
                  overflowWrap: "anywhere",
                }}
              >
                {service.id}
              </p>

              <p
                style={{
                  color: "#64748b",
                  fontSize: "13px",
                }}
              >
                The existing service identifier
                cannot be changed through this form.
              </p>
            </section>
          )}

          {/* Service name */}

          <div className="form-group">
            <label htmlFor="service-form-name">
              Service Name *
            </label>

            <input
              id="service-form-name"
              type="text"
              value={serviceName}
              onChange={(event) =>
                setServiceName(
                  event.target.value
                )
              }
              placeholder="e.g. Inventory Management System"
              maxLength={100}
              disabled={submitting}
              required
              autoComplete="off"
            />

            <p
              style={{
                fontSize: "12px",
                color: "#64748b",
                marginTop: "6px",
              }}
            >
              {serviceName.length} / 100 characters
            </p>
          </div>

          {/* Environment */}

          <div className="form-group">
            <label htmlFor="service-form-environment">
              Environment *
            </label>

            <input
              id="service-form-environment"
              type="text"
              value={environment}
              onChange={(event) =>
                setEnvironment(
                  event.target.value
                )
              }
              placeholder="e.g. Development"
              maxLength={50}
              disabled={submitting}
              required
              autoComplete="off"
            />

            <p
              style={{
                fontSize: "12px",
                color: "#64748b",
                marginTop: "6px",
              }}
            >
              {environment.length} / 50 characters
            </p>
          </div>

          {/* Description */}

          <div className="form-group">
            <label htmlFor="service-form-description">
              Description (optional)
            </label>

            <textarea
              id="service-form-description"
              value={description}
              onChange={(event) =>
                setDescription(
                  event.target.value
                )
              }
              placeholder="Describe the application being monitored..."
              rows={5}
              maxLength={1000}
              disabled={submitting}
              style={{
                width: "100%",
                resize: "vertical",
                padding: "12px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                fontFamily: "inherit",
                fontSize: "14px",
              }}
            />

            <p
              style={{
                fontSize: "12px",
                color: "#64748b",
                marginTop: "6px",
              }}
            >
              {description.length} / 1000 characters
            </p>
          </div>

          {/* Information */}

          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "14px",
              marginTop: "16px",
            }}
          >
            <strong>Important</strong>

            <p
              style={{
                fontSize: "13px",
                marginTop: "8px",
                color: "#64748b",
              }}
            >
              {isEditing
                ? "Updating service information does not configure or restart the monitored application."
                : "Registering a service creates its monitoring identity. The application must be configured separately to send logs."}
            </p>
          </div>

          {/* Error message */}

          {error && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "12px",
                color: "#dc2626",
                marginTop: "16px",
              }}
            >
              <AlertCircle
                size={20}
                style={{ flexShrink: 0 }}
              />

              <span>{error}</span>
            </div>
          )}

          {submitting && (
            <p
              role="status"
              style={{
                color: "#64748b",
                fontSize: "13px",
                marginTop: "16px",
              }}
            >
              Please wait while the service
              information is being saved.
            </p>
          )}

        </div>

        {/* Footer */}

        <div className="log-drawer-footer">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            style={{
              padding: "10px 18px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              background: "#ffffff",
              cursor: submitting
                ? "not-allowed"
                : "pointer",
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={submitting}
          >
            {submitting ? (
              <LoaderCircle
                size={18}
                className="spin"
              />
            ) : isEditing ? (
              <Save size={18} />
            ) : (
              <Plus size={18} />
            )}

            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Register Service"}
          </button>
        </div>
      </form>
    </dialog>
  );
}