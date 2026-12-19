
import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar.jsx";
import AdminNavbar from "./components/AdminNavbar.jsx";
import "./AdminLayout.css";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleMenuToggle = () => {
    setMenuOpen((previous) => !previous);
  };

  const handleMenuClose = () => {
    setMenuOpen(false);
  };

  return (
    <div className="admin-layout">
      <AdminSidebar
        isOpen={menuOpen}
        onClose={handleMenuClose}
      />

      {menuOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={handleMenuClose}
        />
      )}

      <div className="admin-layout-content">
        <AdminNavbar onMenuClick={handleMenuToggle} />

        <main className="admin-layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
