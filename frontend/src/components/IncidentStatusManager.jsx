
import { useState } from "react";

import {
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { updateIncidentStatus } from "../api/incidentApi";
import { useAuth } from "../context/AuthContext";

const allowedTransitions = {
  OPEN: ["INVESTIGATING", "RESOLVED"],
  INVESTIGATING: ["RESOLVED"],
  RESOLVED: [],
};

export default function IncidentStatusManager({
  incident,
  onStatusUpdated,
}) {
  const { isAdmin } = useAuth();

  const [selectedStatus, setSelectedStatus] =
    useState("");

  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isAdmin || !incident) {
    return null;
  }

  const availableStatuses =
    allowedTransitions[incident.status] || [];

  async function handleUpdate(event) {
    event.preventDefault();

    if (updating) return;

    setError("");
    setSuccess("");

    if (
      !selectedStatus ||
      !availableStatuses.includes(selectedStatus)
    ) {
      setError("Please select a valid incident status.");
      return;
    }

    if (selectedStatus === "RESOLVED") {
      const confirmed = window.confirm(
        "Are you sure you want to resolve this incident? Resolved incidents cannot be reopened."
      );

      if (!confirmed) return;
    }

    setUpdating(true);

    try {
      const updatedIncident =
        await updateIncidentStatus(
          incident.id,
          selectedStatus
        );

      setSelectedStatus("");

      setSuccess(
        `Incident status updated to ${updatedIncident.status}.`
      );

      onStatusUpdated?.(updatedIncident);

    } catch (err) {
      const status = err.response?.status;

      if (status === 403) {
        setError(
          "Only administrators can update incident status."
        );
      } else if (status === 409) {
        setError(
          "This incident status cannot be changed. Close and reopen the incident to retrieve its latest status."
        );
      } else if (status === 400) {
        setError(
          "The selected status transition is not allowed."
        );
      } else if (status === 404) {
        setError("Incident not found.");
      } else if (status === 401) {
        setError(
          "Your session has expired. Please sign in again."
        );
      } else if (!err.response) {
        setError(
          "Unable to connect to the backend server. Refresh the incident before retrying."
        );
      } else {
        setError(
          "Unable to update incident status."
        );
      }

    } finally {
      setUpdating(false);
    }
  }

  return (
    <section className="log-drawer-section incident-status-manager">

      <div className="incident-status-header">

        <ShieldCheck size={20} />

        <h3>Incident Status Management</h3>

      </div>

      <p>
        Administrator controls for managing
        the incident lifecycle.
      </p>

      <dl className="log-drawer-fields">

        <div>

          <dt>Current Status</dt>

          <dd>

            <span
              className={
                `status-badge status-${incident.status.toLowerCase()}`
              }
            >
              {incident.status}
            </span>

          </dd>

        </div>

      </dl>

      {availableStatuses.length > 0 ? (

        <form
          className="incident-status-form"
          onSubmit={handleUpdate}
        >

          <label htmlFor="incident-new-status">
            New Status
          </label>

          <select
            id="incident-new-status"
            value={selectedStatus}
            disabled={updating}
            required
            onChange={(event) => {
              setSelectedStatus(event.target.value);
              setError("");
              setSuccess("");
            }}
          >

            <option value="">
              Select a status
            </option>

            {availableStatuses.map((status) => (

              <option
                key={status}
                value={status}
              >
                {status}
              </option>

            ))}

          </select>

          <button
            type="submit"
            disabled={updating || !selectedStatus}
          >

            {updating ? (

              <>
                <LoaderCircle
                  size={16}
                  className="spin"
                />
                Updating...
              </>

            ) : (

              <>
                <ShieldCheck size={16} />
                Update Status
              </>

            )}

          </button>

        </form>

      ) : (

        <div className="overview-placeholder">

          <CheckCircle2 size={18} />

          <p>
            This incident has been resolved.
            No further status changes are allowed.
          </p>

        </div>

      )}

      {error && (

        <div
          className="overview-error"
          role="alert"
        >

          <AlertCircle size={18} />

          <span>{error}</span>

        </div>

      )}

      {success && (

        <div
          className="incident-status-success"
          role="status"
          style={{
            color: "#15803d",
            marginTop: "12px",
          }}
        >

          <CheckCircle2 size={18} />

          <p>{success}</p>

        </div>

      )}

    </section>
  );
}
