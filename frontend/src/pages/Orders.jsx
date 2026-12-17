
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FiPackage,
  FiCalendar,
  FiUser,
  FiCreditCard,
  FiTruck,
  FiXCircle,
  FiShoppingBag,
  FiArrowRight,
  FiRefreshCw,
  FiTag
} from "react-icons/fi";

import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const token = localStorage.getItem("customerToken");

  const fetchOrders = async () => {
    setLoading(true);

    try {
      const response = await axios.get(
        "https://shopsphere-nv7i.onrender.com/api/orders/my-orders/",
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      setOrders(response.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load your orders. Please log in again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${orderId}?`
    );

    if (!confirmed) return;

    setCancellingId(orderId);
    setError("");

    try {
      const response = await axios.post(
        `https://shopsphere-nv7i.onrender.com/api/orders/my-orders/${orderId}/cancel/`,
        {},
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? response.data.order : order
        )
      );

      alert("Order cancelled successfully!");
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.error ||
        "Unable to cancel this order. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatPrice = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getStatusClass = (status) => {
    switch (status) {
      case "Delivered":
        return "delivered";
      case "Cancelled":
        return "cancelled";
      case "Processing":
        return "processing";
      case "Pending":
        return "pending";
      case "Shipped":
        return "shipped";
      case "Out for Delivery":
        return "processing";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <div className="ss-orders-page">
        <div className="ss-orders-state">
          <FiRefreshCw className="ss-orders-loader" />
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="ss-orders-page">
        <div className="ss-orders-state ss-orders-error">
          <FiXCircle />
          <h3>Unable to load orders</h3>
          <p>{error}</p>
          <button onClick={fetchOrders} className="ss-orders-retry">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ss-orders-page">
      <div className="ss-orders-container">

        <div className="ss-orders-header">
          <div>
            <span className="ss-orders-eyebrow">
              YOUR SHOPPING ACTIVITY
            </span>
            <h1>My Orders</h1>
            <p>View and manage all your ShopSphere purchases.</p>
          </div>

          <div className="ss-orders-count">
            <FiPackage />
            <div>
              <strong>{orders.length}</strong>
              <span>Total Orders</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="ss-orders-alert">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="ss-orders-empty">
            <div className="ss-orders-empty-icon">
              <FiShoppingBag />
            </div>

            <h2>No orders yet!</h2>
            <p>
              Your placed orders will appear here.
              Start exploring and find something you love.
            </p>

            <Link to="/products" className="ss-orders-shop-btn">
              Start Shopping <FiArrowRight />
            </Link>
          </div>
        ) : (
          <div className="ss-orders-list">
            {orders.map((order) => {
              const canCancel = ["Pending", "Processing"].includes(
                order.status
              );

              return (
                <div className="ss-order-card" key={order.id}>

                  <div className="ss-order-card-header">
                    <div className="ss-order-number">
                      <div className="ss-order-icon">
                        <FiPackage />
                      </div>

                      <div>
                        <span>ORDER NUMBER</span>
                        <h3>#{order.id}</h3>
                      </div>
                    </div>

                    <span
                      className={`ss-order-status ${getStatusClass(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="ss-order-meta">
                    <div>
                      <FiCalendar />
                      <span>
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>

                    <div>
                      <FiUser />
                      <span>{order.customer_name}</span>
                    </div>

                    <div>
                      <FiCreditCard />
                      <span>{order.payment_method}</span>
                    </div>
                  </div>

                  <div className="ss-order-products">
                    <h4>Order Items</h4>

                    {order.items.map((item) => (
                      <div className="ss-order-product" key={item.id}>

                        <div className="ss-order-product-image">
                          {item.product_image ? (
                            <img
                              src={item.product_image}
                              alt={item.product_name}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <FiShoppingBag />
                          )}
                        </div>

                        <div className="ss-order-product-info">
                          <strong>{item.product_name}</strong>

                          {item.product_category && (
                            <span className="ss-order-product-category">
                              {item.product_category}
                            </span>
                          )}

                          {item.product_description && (
                            <p className="ss-order-product-description">
                              {item.product_description}
                            </p>
                          )}

                          <div className="ss-order-product-extra">
                            {item.product_sku && (
                              <span>
                                <FiTag /> SKU: {item.product_sku}
                              </span>
                            )}

                            <span>Quantity: {item.quantity}</span>
                          </div>
                        </div>

                        <div className="ss-order-product-price">
                          <strong>
                            ₹{formatPrice(
                              Number(item.price) * item.quantity
                            )}
                          </strong>
                          <span>₹{formatPrice(item.price)} / item</span>
                        </div>

                      </div>
                    ))}
                  </div>

                  <div className="ss-order-card-footer">
                    <div className="ss-order-total">
                      <span>Order Total</span>
                      <strong>₹{formatPrice(order.total_amount)}</strong>
                    </div>

                    <div className="ss-order-actions">
                      <Link
                        to={`/orders/${order.id}/track`}
                        className="ss-order-track-btn"
                      >
                        <FiTruck />
                        Track Order
                      </Link>

                      {canCancel && (
                        <button
                          className="ss-order-cancel-btn"
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancellingId === order.id}
                        >
                          <FiXCircle />
                          {cancellingId === order.id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}
                    </div>
                  </div>

                  {order.status === "Cancelled" && (
                    <div className="ss-order-cancelled-note">
                      <FiXCircle />
                      This order has been cancelled.
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
