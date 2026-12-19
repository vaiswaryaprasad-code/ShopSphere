
import { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

import {
  FiShoppingBag,
  FiDollarSign,
  FiUsers,
  FiPackage,
  FiTrendingUp,
  FiClock
} from "react-icons/fi";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { API_URL } from "../../config/api.js";

function AdminDashboard() {
  const [stats, setStats] = useState({
    total_sales: 0,
    total_orders: 0,
    total_products: 0,
    total_customers: 0,
    monthly_sales: [],
    order_status: [],
    recent_orders: [],
    low_stock_products: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");

    axios
      .get(`${API_URL}/admin/dashboard/`, {
        headers: {
          Authorization: `Token ${adminToken}`
        }
      })
      .then((response) => {
        setStats(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load dashboard statistics.");
        setLoading(false);
      });
  }, []);

  const statistics = [
    {
      title: "Total Sales",
      value: `₹${Number(stats.total_sales).toLocaleString("en-IN")}`,
      icon: <FiDollarSign />,
      color: "primary"
    },
    {
      title: "Total Orders",
      value: stats.total_orders,
      icon: <FiShoppingBag />,
      color: "success"
    },
    {
      title: "Total Products",
      value: stats.total_products,
      icon: <FiPackage />,
      color: "warning"
    },
    {
      title: "Total Customers",
      value: stats.total_customers,
      icon: <FiUsers />,
      color: "info"
    }
  ];

  const statusColors = {
    Pending: "#ffc107",
    Processing: "#0d6efd",
    Shipped: "#17a2b8",
    "Out for Delivery": "#6f42c1",
    Delivered: "#198754",
    Cancelled: "#dc3545"
  };

  if (loading) {
    return (
      <div className="container-fluid p-4 admin-dashboard">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid p-4 admin-dashboard">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4 admin-dashboard">

      <div className="mb-4">
        <h2 className="fw-bold">Dashboard Overview</h2>
        <p className="text-muted">
          Welcome to your ShopSphere Admin Dashboard.
        </p>
      </div>

      <div className="row g-4 mb-4">
        {statistics.map((item) => (
          <div className="col-md-6 col-xl-3" key={item.title}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-2">{item.title}</p>
                  <h3 className="fw-bold mb-0">{item.value}</h3>
                </div>

                <div
                  className={`bg-${item.color}-subtle text-${item.color} rounded-circle p-3`}
                  style={{ fontSize: "25px" }}
                >
                  {item.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-4">
            <FiTrendingUp className="me-2 text-primary" />
            Monthly Sales Analytics
          </h5>

          {stats.monthly_sales && stats.monthly_sales.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.monthly_sales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis
                  tickFormatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                />
                <Tooltip
                  formatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                />
                <Bar
                  dataKey="sales"
                  name="Sales"
                  fill="#0d6efd"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-muted py-5">
              <FiTrendingUp size={40} className="mb-3" />
              <p className="mb-1 fw-semibold">
                No delivered sales data available yet.
              </p>
              <small>
                Monthly sales will appear here when orders are marked as Delivered.
              </small>
            </div>
          )}
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-4">
            <FiShoppingBag className="me-2 text-primary" />
            Order Status Overview
          </h5>

          {stats.order_status && stats.order_status.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={stats.order_status}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={115}
                  paddingAngle={4}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {stats.order_status.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={statusColors[entry.status] || "#8884d8"}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted text-center py-5">
              No order data available yet.
            </p>
          )}
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-4">
            <FiPackage className="me-2 text-danger" />
            Low Stock Alert
          </h5>

          {stats.low_stock_products &&
          stats.low_stock_products.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Product ID</th>
                    <th>Product Name</th>
                    <th>Available Stock</th>
                    <th>Alert</th>
                  </tr>
                </thead>

                <tbody>
                  {stats.low_stock_products.map((product) => (
                    <tr key={product.id}>
                      <td>#{product.id}</td>
                      <td className="fw-semibold">{product.name}</td>
                      <td>{product.stock}</td>
                      <td>
                        <span className="badge bg-danger">
                          {product.stock === 0
                            ? "Out of Stock"
                            : "Low Stock"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center text-muted py-4">
              <FiPackage size={35} className="mb-2" />
              <p className="mb-0">
                All products have sufficient stock.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <h5 className="fw-bold mb-4">
            <FiClock className="me-2 text-primary" />
            Recent Activity
          </h5>

          {stats.recent_orders.length > 0 ? (
            <div className="list-group list-group-flush">
              {stats.recent_orders.map((order) => (
                <div
                  key={order.id}
                  className="list-group-item d-flex align-items-center gap-3 py-3"
                >
                  <div
                    className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                    style={{
                      width: "42px",
                      height: "42px",
                      flexShrink: 0
                    }}
                  >
                    <FiShoppingBag size={20} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="fw-semibold">
                      Order #{order.id} — {order.customer_name}
                    </div>

                    <small className="text-muted">
                      {order.status === "Pending"
                        ? "New order received"
                        : `Order is currently ${order.status}`}
                    </small>

                    <div className="text-muted small">
                      {new Date(order.created_at).toLocaleString("en-IN")}
                    </div>
                  </div>

                  <span
                    className="badge"
                    style={{
                      backgroundColor:
                        statusColors[order.status] || "#6c757d",
                      color:
                        order.status === "Pending" ? "#212529" : "#fff"
                    }}
                  >
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-center py-4">
              No recent activity available.
            </p>
          )}
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold mb-4">
                <FiShoppingBag className="me-2 text-primary" />
                Recent Orders
              </h5>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stats.recent_orders.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4">
                          No recent orders found.
                        </td>
                      </tr>
                    ) : (
                      stats.recent_orders.map((order) => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>{order.customer_name}</td>
                          <td>
                            {new Date(order.created_at).toLocaleDateString("en-IN")}
                          </td>
                          <td>
                            ₹{Number(order.total_amount).toLocaleString("en-IN")}
                          </td>
                          <td>
                            <span className="badge bg-primary">
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;
