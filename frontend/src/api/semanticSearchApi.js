import axiosClient from "./axiosClient";

export async function semanticSearchLogs(
  query,
  limit = 10,
  filters = {}
) {
  const params = {
    query: query.trim(),
    limit,
  };

  if (filters.serviceId) {
    params.serviceId = filters.serviceId;
  }

  if (filters.level) {
    params.level = filters.level;
  }

  if (
    filters.minSimilarity !== undefined &&
    filters.minSimilarity !== null &&
    filters.minSimilarity !== ""
  ) {
    params.minSimilarity = Number(filters.minSimilarity);
  }

  const response = await axiosClient.get(
    "/logs/semantic-search",
    { params }
  );

  return response.data;
}