
import { useEffect, useState } from "react";
import axios from "axios";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const statusOptions = [
    "Pending",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
  ];

  const adminToken = localStorage.getItem("adminToken");

  const authHeaders = {
    Authorization: `Token ${adminToken}`
  };

  useEffect(() => {
    axios
      .get("https://shopsphere-nv7i.onrender.com/api/orders/", {
        headers: authHeaders
      })
      .then((response) => {
        setOrders(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load orders.");
        setLoading(false);
      });
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);

    try {
      const response = await axios.patch(
        `https://shopsphere-nv7i.onrender.com/api/orders/${orderId}/status/`,
        { status: newStatus },
        { headers: authHeaders }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? response.data : order
        )
      );
    } catch (err) {
      console.error(err);
      alert("Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="container-fluid p-4">Loading orders...</div>;
  }

  if (error) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2 className="fw-bold">Order Management</h2>
        <p className="text-muted">
          View and manage customer orders.
        </p>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customer_name}</td>
                      <td>{order.phone}</td>
                      <td>{order.payment_method}</td>
                      <td>
                        ₹{Number(order.total_amount).toLocaleString("en-IN")}
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value)
                          }
                          style={{ minWidth: "150px" }}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingId === order.id && (
                          <small className="text-muted">Updating...</small>
                        )}
                      </td>
                      <td>
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="text-muted mb-0">
            Total Orders: {orders.length}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminOrders;
