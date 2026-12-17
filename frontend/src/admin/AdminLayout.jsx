
import { Outlet } from "react-router-dom";
import AdminSidebar from "./components/AdminSidebar.jsx";
import AdminNavbar from "./components/AdminNavbar.jsx";

function AdminLayout() {
  return (
    <div>
      <AdminSidebar />

      <div
        style={{
          marginLeft: "250px",
          minHeight: "100vh",
          backgroundColor: "#f5f7fb"
        }}
      >
        <AdminNavbar />

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
