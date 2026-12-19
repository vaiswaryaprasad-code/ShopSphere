
import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar.jsx";
import AdminNavbar from "./components/AdminNavbar.jsx";
import "./AdminLayout.css";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="admin-layout">
      <AdminSidebar
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      {menuOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="admin-layout-content">
        <AdminNavbar
          onMenuClick={() => setMenuOpen(!menuOpen)}
        />

        <main className="admin-layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
