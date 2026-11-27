
import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const toggleSidebar = () => {
    setSidebarOpen((previous) => !previous);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">

      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <div
        className={`sidebar-container ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <Sidebar />
      </div>

      <div className="dashboard-main">

        <Header onMenuClick={toggleSidebar} />

        <main className="dashboard-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
