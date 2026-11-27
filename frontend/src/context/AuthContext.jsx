
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../api/authApi";

import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore authentication when the page is refreshed
  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const token = sessionStorage.getItem("accessToken");

      try {
        if (token) {
          const currentUser = await getCurrentUser();

          if (active) {
            setUser(currentUser);
          }
        }
      } catch {
        if (active) {
          sessionStorage.removeItem("accessToken");
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  // Handle expired or invalid authentication
  useEffect(() => {
    const interceptor = axiosClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          const requestUrl = error.config?.url;

          if (
            requestUrl !== "/auth/login" &&
            requestUrl !== "/auth/register"
          ) {
            sessionStorage.removeItem("accessToken");
            setUser(null);
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axiosClient.interceptors.response.eject(interceptor);
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await loginUser(credentials);

    sessionStorage.setItem(
      "accessToken",
      response.accessToken
    );

    setUser(response.user);

    return response.user;
  };

  // Register
  const register = async (userData) => {
    return await registerUser(userData);
  };

  // Logout
  const logout = () => {
    sessionStorage.removeItem("accessToken");
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "ADMIN",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
}
