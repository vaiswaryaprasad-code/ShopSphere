
import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiShoppingBag,
  FiPackage,
  FiUsers,
  FiTag,
  FiLogOut
} from "react-icons/fi";

function AdminSidebar() {
  return (
    <div
      className="bg-dark text-white p-3"
      style={{
        width: "250px",
        minHeight: "100vh",
        position: "fixed",
        top: 0,
        left: 0
      }}
    >
      <h4 className="fw-bold text-center mb-4">
        ShopSphere
      </h4>

      <p className="text-secondary small fw-bold">
        ADMIN MENU
      </p>

      <div className="d-flex flex-column gap-2">

        <NavLink to="/admin/dashboard" className="admin-link">
          <FiGrid /> Dashboard
        </NavLink>

        <NavLink to="/admin/products" className="admin-link">
          <FiShoppingBag /> Products
        </NavLink>

        <NavLink to="/admin/orders" className="admin-link">
          <FiPackage /> Orders
        </NavLink>

        <NavLink to="/admin/customers" className="admin-link">
          <FiUsers /> Customers
        </NavLink>

        <NavLink to="/admin/categories" className="admin-link">
          <FiTag /> Categories
        </NavLink>

      </div>

      <div className="mt-5">
        <NavLink to="/" className="admin-link">
          <FiLogOut /> Back to Store
        </NavLink>
      </div>
    </div>
  );
}

export default AdminSidebar;
