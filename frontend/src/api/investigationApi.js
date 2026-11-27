import axiosClient from "./axiosClient";

export async function getInvestigationContext(incidentId) {
  const response = await axiosClient.get(
    `/incidents/${incidentId}/context`
  );

  return response.data;
}

export async function generateInvestigation(
  incidentId,
  mode = "llm"
) {
  const response = await axiosClient.post(
    `/incidents/${incidentId}/analyze`,
    null,
    {
      params: { mode },
    }
  );

  return response.data;
}

export async function getInvestigationHistory(
  incidentId,
  { page = 0, size = 10 } = {}
) {
  const response = await axiosClient.get(
    `/incidents/${incidentId}/analyses`,
    {
      params: { page, size },
    }
  );

  return response.data;
}