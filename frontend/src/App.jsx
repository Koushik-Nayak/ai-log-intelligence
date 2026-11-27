import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import DashboardPage from "./pages/DashboardPage";
import LogsPage from "./pages/LogsPage";
import AnomaliesPage from "./pages/AnomaliesPage";
import IncidentsPage from "./pages/IncidentsPage";
import SemanticSearchPage from "./pages/SemanticSearchPage";
import InvestigationPage from "./pages/InvestigationPage";
import ServicesPage from "./pages/ServicesPage";

import DashboardLayout from "./layouts/DashboardLayout";

import "./styles/auth.css";
import "./styles/dashboard.css";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route
            path="/"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

          {/* Public routes */}

          <Route element={<PublicRoute />}>
            <Route
              path="/login"
              element={<LoginPage />}
            />

            <Route
              path="/register"
              element={<RegisterPage />}
            />
          </Route>

          {/* Protected workspace routes */}

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>

              <Route
                path="/dashboard"
                element={<DashboardPage />}
              />

              <Route
                path="/logs"
                element={<LogsPage />}
              />

              <Route
                path="/anomalies"
                element={<AnomaliesPage />}
              />

              <Route
                path="/incidents"
                element={<IncidentsPage />}
              />

              <Route
                path="/semantic-search"
                element={<SemanticSearchPage />}
              />

              <Route
                path="/investigation"
                element={<InvestigationPage />}
              />

              <Route
                path="/services"
                element={<ServicesPage />}
              />

            </Route>
          </Route>

          {/* Unknown routes */}

          <Route
            path="*"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
import "./styles/workspace.css";
