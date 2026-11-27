
import { useLocation } from "react-router-dom";
import { Menu, ShieldCheck } from "lucide-react";

import { useAuth } from "../context/AuthContext";

const pageTitles = {
  "/dashboard": "Overview",
  "/logs": "Log Explorer",
  "/anomalies": "Anomaly Detection",
  "/incidents": "Incidents",
  "/semantic-search": "Semantic Search",
  "/investigation": "AI Investigation",
  "/services": "Services",
};

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();

  const pageTitle =
    pageTitles[location.pathname] ||
    pageTitles[
      "/" + location.pathname.split("/")[1]
    ] ||
    "Workspace";

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  return (
    <header className="dashboard-header">

      <div className="header-left">

        <button
          type="button"
          className="header-menu-button"
          onClick={onMenuClick}
          aria-label="Toggle navigation"
        >
          <Menu size={22} />
        </button>

        <div className="header-breadcrumb">

          <span>Workspace</span>

          <span className="breadcrumb-separator">
            /
          </span>

          <strong>{pageTitle}</strong>

        </div>

      </div>

      <div className="header-right">

        <div className="header-role">

          <ShieldCheck size={16} />

          <span>
            {user?.role === "ADMIN"
              ? "Administrator"
              : "Workspace User"}
          </span>

        </div>

        <div className="header-user">

          <div className="header-user-avatar">
            {initials}
          </div>

          <div className="header-user-details">

            <strong>
              {user?.name || "User"}
            </strong>

            <span>
              {user?.email}
            </span>

          </div>

        </div>

      </div>

    </header>
  );
}
