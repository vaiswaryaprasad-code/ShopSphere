
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiGrid,
  FiShoppingBag,
  FiPackage,
  FiUsers,
  FiTag,
  FiLogOut,
  FiArrowLeft,
  FiX
} from "react-icons/fi";
import { API_URL } from "../../config/api.js";
import "./AdminSidebar.css";

function AdminSidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const adminToken = localStorage.getItem("adminToken");

    try {
      if (adminToken) {
        await axios.post(
          `${API_URL}/accounts/logout/`,
          {},
          {
            headers: {
              Authorization: `Token ${adminToken}`
            }
          }
        );
      }
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUsername");
      navigate("/admin/login");
    }
  };

  const handleNavigation = () => {
    onClose?.();
  };

  return (
    <aside className={`admin-sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="admin-sidebar-header">
        <h4 className="admin-sidebar-title">ShopSphere</h4>

        <button
          type="button"
          className="admin-sidebar-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          <FiX size={24} />
        </button>
      </div>

      <p className="admin-sidebar-heading">ADMIN MENU</p>

      <nav className="admin-sidebar-links">
        <NavLink onClick={handleNavigation} to="/admin/dashboard" className="admin-link">
          <FiGrid /> <span>Dashboard</span>
        </NavLink>

        <NavLink onClick={handleNavigation} to="/admin/products" className="admin-link">
          <FiShoppingBag /> <span>Products</span>
        </NavLink>

        <NavLink onClick={handleNavigation} to="/admin/orders" className="admin-link">
          <FiPackage /> <span>Orders</span>
        </NavLink>

        <NavLink onClick={handleNavigation} to="/admin/customers" className="admin-link">
          <FiUsers /> <span>Customers</span>
        </NavLink>

        <NavLink onClick={handleNavigation} to="/admin/categories" className="admin-link">
          <FiTag /> <span>Categories</span>
        </NavLink>
      </nav>

      <div className="admin-sidebar-bottom">
        <NavLink onClick={handleNavigation} to="/" className="admin-link">
          <FiArrowLeft /> <span>Back to Store</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="admin-link admin-logout"
        >
          <FiLogOut /> <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
