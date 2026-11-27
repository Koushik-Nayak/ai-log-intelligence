
import { NavLink } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  FileText,
  Radar,
  AlertTriangle,
  Search,
  BrainCircuit,
  Server,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigationItems = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Log Explorer",
    path: "/logs",
    icon: FileText,
  },
  {
    label: "Anomaly Detection",
    path: "/anomalies",
    icon: Radar,
  },
  {
    label: "Incidents",
    path: "/incidents",
    icon: AlertTriangle,
  },
  {
    label: "Semantic Search",
    path: "/semantic-search",
    icon: Search,
  },
  {
    label: "AI Investigation",
    path: "/investigation",
    icon: BrainCircuit,
  },
  {
    label: "Services",
    path: "/services",
    icon: Server,
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  return (
    <aside className="dashboard-sidebar">

      <div className="sidebar-brand">

        <div className="sidebar-brand-icon">
          <Activity size={24} strokeWidth={2.2} />
        </div>

        <div className="sidebar-brand-text">
          <strong>Log Intelligence</strong>
          <span>Observability Platform</span>
        </div>

      </div>

      <div className="sidebar-navigation">

        <p className="sidebar-section-label">
          WORKSPACE
        </p>

        <nav
          className="sidebar-nav"
          aria-label="Main navigation"
        >

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `sidebar-link ${
                    isActive ? "sidebar-link-active" : ""
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

        </nav>

      </div>

      <div className="sidebar-bottom">

        <div className="sidebar-user">

          <div className="sidebar-user-avatar">
            {initials}
          </div>

          <div className="sidebar-user-details">

            <strong>
              {user?.name || "User"}
            </strong>

            <span>
              {user?.role === "ADMIN"
                ? "Administrator"
                : "Workspace User"}
            </span>

          </div>

        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={logout}
        >
          <LogOut size={18} />
          <span>Sign out</span>
        </button>

      </div>

    </aside>
  );
}
