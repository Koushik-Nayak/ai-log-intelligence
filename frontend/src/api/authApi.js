
import axiosClient from "./axiosClient";

// Register a new user
export const registerUser = async (userData) => {
  const response = await axiosClient.post(
    "/auth/register",
    userData
  );

  return response.data;
};

// Login an existing user
export const loginUser = async (credentials) => {
  const response = await axiosClient.post(
    "/auth/login",
    credentials
  );

  return response.data;
};

// Get authenticated user details
export const getCurrentUser = async () => {
  const response = await axiosClient.get("/auth/me");

  return response.data;
};
