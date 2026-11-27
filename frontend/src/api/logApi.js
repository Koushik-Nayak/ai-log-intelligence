
import axiosClient from "./axiosClient";

export async function getLogs({
  page = 0,
  size = 20,
  serviceId,
  level,
} = {}) {
  const params = {
    page,
    size,
  };

  if (serviceId) {
    params.serviceId = serviceId;
  }

  if (level) {
    params.level = level;
  }

  const response = await axiosClient.get(
    "/logs",
    { params }
  );

  return response.data;
}

export async function searchLogs({
  keyword,
  page = 0,
  size = 20,
}) {
  const response = await axiosClient.get(
    "/logs/search",
    {
      params: {
        keyword: keyword.trim(),
        page,
        size,
      },
    }
  );

  return response.data;
}

export async function getLogById(logId) {
  const response = await axiosClient.get(
    `/logs/${logId}`
  );

  return response.data;
}
