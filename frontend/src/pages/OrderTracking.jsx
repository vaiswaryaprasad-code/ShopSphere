
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

import {
  FiPackage,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiMapPin,
  FiCalendar,
  FiCreditCard,
  FiArrowLeft,
  FiXCircle,
  FiShoppingBag,
  FiRefreshCw,
  FiUser
} from "react-icons/fi";

import "./OrderTracking.css";

const statusSteps = [
  {
    label: "Pending",
    description: "Your order has been placed.",
    icon: FiClock
  },
  {
    label: "Processing",
    description: "Your order is being prepared.",
    icon: FiPackage
  },
  {
    label: "Shipped",
    description: "Your order has been shipped.",
    icon: FiTruck
  },
  {
    label: "Out for Delivery",
    description: "Your order is on its way.",
    icon: FiMapPin
  },
  {
    label: "Delivered",
    description: "Your order has been delivered.",
    icon: FiCheckCircle
  }
];

function OrderTracking() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("customerToken");

        if (!token) {
          setError("Please log in to view your order details.");
          return;
        }

        const response = await axios.get(
          `https://shopsphere-nv7i.onrender.com/api/orders/my-orders/${id}/`,
          {
            headers: {
              Authorization: `Token ${token}`
            }
          }
        );

        setOrder(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          setError("Your session has expired. Please log in again.");
        } else if (err.response?.status === 404) {
          setError("Order not found.");
        } else {
          setError("Unable to load order details. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const currentStatus = order?.status || "Pending";

  const currentStep = statusSteps.findIndex(
    (step) => step.label.toLowerCase() === currentStatus.toLowerCase()
  );

  if (loading) {
    return (
      <div className="ss-tracking-page">
        <div className="ss-tracking-loading">
          <FiRefreshCw className="ss-tracking-loader-icon" />
          <h3>Loading order details...</h3>
          <p>Please wait while we retrieve your order information.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ss-tracking-page">
        <div className="ss-tracking-error">
          <FiXCircle />
          <h3>Unable to Track Order</h3>
          <p>{error}</p>
          <Link to="/orders" className="ss-tracking-back">
            <FiArrowLeft /> Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="ss-tracking-page">
      <div className="ss-tracking-container">

        {/* Header */}
        <div className="ss-tracking-header">
          <Link to="/orders" className="ss-tracking-back-link">
            <FiArrowLeft /> Back to My Orders
          </Link>

          <div>
            <span className="ss-tracking-eyebrow">ORDER DETAILS</span>
            <h1>Track Your Order</h1>
            <p>
              Follow your order status and view your purchase details.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="ss-tracking-card">
          <div className="ss-tracking-card-header">
            <div>
              <span className="ss-tracking-label">ORDER ID</span>
              <h2>#{order.id}</h2>
            </div>

            <span
              className={`ss-tracking-status ${
                currentStatus.toLowerCase().replaceAll(" ", "-")
              }`}
            >
              {currentStatus}
            </span>
          </div>

          <div className="ss-tracking-summary">
            <div className="ss-tracking-summary-item">
              <FiUser />
              <div>
                <span>Customer</span>
                <strong>{order.customer_name || "Customer"}</strong>
              </div>
            </div>

            <div className="ss-tracking-summary-item">
              <FiCalendar />
              <div>
                <span>Order Date</span>
                <strong>{formatDate(order.created_at)}</strong>
              </div>
            </div>

            <div className="ss-tracking-summary-item">
              <FiCreditCard />
              <div>
                <span>Payment Method</span>
                <strong>{order.payment_method || "Not available"}</strong>
              </div>
            </div>

            <div className="ss-tracking-summary-item">
              <FiPackage />
              <div>
                <span>Total Amount</span>
                <strong>₹{Number(order.total_amount || 0).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Progress */}
        <div className="ss-tracking-card">
          <div className="ss-tracking-section-heading">
            <div>
              <span className="ss-tracking-eyebrow">DELIVERY UPDATES</span>
              <h2>Order Progress</h2>
            </div>
          </div>

          {currentStatus.toLowerCase() === "cancelled" ? (
            <div className="ss-tracking-cancelled">
              <FiXCircle />
              <div>
                <h3>Order Cancelled</h3>
                <p>This order has been cancelled.</p>
              </div>
            </div>
          ) : (
            <div className="ss-tracking-progress">
              {statusSteps.map((step, index) => {
                const StepIcon = step.icon;
                const completed = currentStep >= 0 && index <= currentStep;
                const active = index === currentStep;

                return (
                  <div
                    className={`ss-tracking-step ${
                      completed ? "completed" : ""
                    } ${active ? "active" : ""}`}
                    key={step.label}
                  >
                    <div className="ss-tracking-step-icon">
                      <StepIcon />
                    </div>

                    <div className="ss-tracking-step-content">
                      <h4>{step.label}</h4>
                      <p>{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="ss-tracking-note">
            <FiClock />
            Order progress is updated when the order status changes.
          </p>
        </div>

        {/* Ordered Products */}
        <div className="ss-tracking-card">
          <div className="ss-tracking-section-heading">
            <div>
              <span className="ss-tracking-eyebrow">YOUR PURCHASE</span>
              <h2>Ordered Products</h2>
            </div>
          </div>

          <div className="ss-tracking-products">
            {order.items?.length > 0 ? (
              order.items.map((item) => (
                <div className="ss-tracking-product" key={item.id}>
                  <div className="ss-tracking-product-image">
                    {item.product_image ? (
                      <img
                        src={item.product_image}
                        alt={item.product_name || "Product"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <FiShoppingBag />
                    )}
                  </div>

                  <div className="ss-tracking-product-details">
                    <h3>{item.product_name || "Product"}</h3>

                    {item.product_category && (
                      <span className="ss-tracking-product-category">
                        {item.product_category}
                      </span>
                    )}

                    <p>
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <div className="ss-tracking-product-price">
                    <span>Item Total</span>
                    <strong>
                      ₹
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 0)
                      ).toFixed(2)}
                    </strong>
                  </div>
                </div>
              ))
            ) : (
              <p className="ss-tracking-empty">
                No product details available.
              </p>
            )}
          </div>
        </div>

        {/* Order Activity */}
        <div className="ss-tracking-card">
          <div className="ss-tracking-section-heading">
            <div>
              <span className="ss-tracking-eyebrow">ORDER HISTORY</span>
              <h2>Order Activity</h2>
            </div>
          </div>

          <div className="ss-tracking-history">
            {order.status_history?.length > 0 ? (
              [...order.status_history]
                .sort(
                  (a, b) =>
                    new Date(b.changed_at) - new Date(a.changed_at)
                )
                .map((history) => (
                  <div
                    className="ss-tracking-history-item"
                    key={history.id}
                  >
                    <div className="ss-tracking-history-icon">
                      <FiCheckCircle />
                    </div>

                    <div className="ss-tracking-history-content">
                      <h4>{history.status}</h4>

                      {history.note && <p>{history.note}</p>}

                      <span>{formatDate(history.changed_at)}</span>

                      {history.changed_by && (
                        <small>
                          Updated by {history.changed_by}
                        </small>
                      )}
                    </div>
                  </div>
                ))
            ) : (
              <p className="ss-tracking-empty">
                No order activity available yet.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="ss-tracking-footer">
          <Link to="/orders" className="ss-tracking-back">
            <FiArrowLeft /> Back to My Orders
          </Link>
        </div>

      </div>
    </div>
  );
}

export default OrderTracking;
