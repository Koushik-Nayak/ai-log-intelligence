
import axiosClient from "./axiosClient";

export async function getAnomalies({
  page = 0,
  size = 20,
  serviceId,
  anomaly,
} = {}) {
  const params = {
    page,
    size,
  };

  if (serviceId) {
    params.serviceId = serviceId;
  }

  if (typeof anomaly === "boolean") {
    params.anomaly = anomaly;
  }

  const response = await axiosClient.get(
    "/anomalies",
    { params }
  );

  return response.data;
}

export async function getAnomalyById(anomalyId) {
  const response = await axiosClient.get(
    `/anomalies/${anomalyId}`
  );

  return response.data;
}

export async function analyzeLogWindow(
  serviceId,
  windowStart
) {
  const response = await axiosClient.post(
    "/anomalies/analyze",
    null,
    {
      params: {
        serviceId,
        windowStart,
      },
    }
  );

  return response.data;
}
