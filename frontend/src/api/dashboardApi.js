
import axiosClient from "./axiosClient";

export async function getDashboardSummary() {
  const response = await axiosClient.get(
    "/dashboard/summary"
  );

  return response.data;
}

export async function getLogTrends() {
  const response = await axiosClient.get(
    "/dashboard/log-trends"
  );

  return response.data;
}

export async function getRecentIncidents() {
  const response = await axiosClient.get(
    "/incidents",
    {
      params: {
        page: 0,
        size: 5,
      },
    }
  );

  return response.data.content;
}
