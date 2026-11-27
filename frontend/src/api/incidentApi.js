
import axiosClient from "./axiosClient";

export async function getIncidents({
  page = 0,
  size = 20,
  serviceId,
  status,
  severity,
} = {}) {
  const params = {
    page,
    size,
  };

  if (serviceId) {
    params.serviceId = serviceId;
  }

  if (status) {
    params.status = status;
  }

  if (severity) {
    params.severity = severity;
  }

  const response = await axiosClient.get(
    "/incidents",
    { params }
  );

  return response.data;
}

export async function getIncidentById(incidentId) {
  const response = await axiosClient.get(
    `/incidents/${incidentId}`
  );

  return response.data;
}

export async function getIncidentLogs(
  incidentId,
  { page = 0, size = 20 } = {}
) {
  const response = await axiosClient.get(
    `/incidents/${incidentId}/logs`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
}

export async function updateIncidentStatus(
  incidentId,
  status
) {
  const response = await axiosClient.patch(
    `/incidents/${incidentId}/status`,
    { status }
  );

  return response.data;
}
