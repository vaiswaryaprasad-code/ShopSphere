
import { useEffect, useState } from "react";
import axios from "axios";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");

    axios
      .get("https://shopsphere-nv7i.onrender.com/api/orders/", {
        headers: {
          Authorization: `Token ${adminToken}`
        }
      })
      .then((response) => {
        const customerMap = {};

        response.data.forEach((order) => {
          const key = (order.email || "").toLowerCase();

          if (!key) return;

          if (!customerMap[key]) {
            customerMap[key] = {
              name: order.customer_name,
              email: order.email,
              phone: order.phone,
              totalOrders: 0,
              totalSpent: 0
            };
          }

          customerMap[key].totalOrders += 1;
          customerMap[key].totalSpent += Number(order.total_amount);
        });

        setCustomers(Object.values(customerMap));
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load customers.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="container-fluid p-4">Loading customers...</div>;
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
      <h2 className="fw-bold mb-2">Customer Management</h2>

      <p className="text-muted mb-4">
        View customers who have placed orders.
      </p>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                </tr>
              </thead>

              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.email}>
                      <td><strong>{customer.name}</strong></td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.totalOrders}</td>
                      <td>
                        ₹{customer.totalSpent.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="text-muted mb-0">
            Total Customers: {customers.length}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminCustomers;
