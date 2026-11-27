
import axiosClient from "./axiosClient";

export async function getServices() {
  const response = await axiosClient.get(
    "/services"
  );

  return response.data;
}

export async function getServiceById(serviceId) {
  const response = await axiosClient.get(
    `/services/${serviceId}`
  );

  return response.data;
}

export async function createService(serviceData) {
  const response = await axiosClient.post(
    "/services",
    serviceData
  );

  return response.data;
}

export async function updateService(
  serviceId,
  serviceData
) {
  const response = await axiosClient.put(
    `/services/${serviceId}`,
    serviceData
  );

  return response.data;
}
