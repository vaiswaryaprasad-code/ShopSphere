
import { Link, useLocation } from "react-router-dom";
import {
  FiCheckCircle,
  FiPackage,
  FiShoppingBag,
  FiArrowRight,
  FiHash,
  FiUser,
  FiCreditCard,
  FiClock,
  FiCheck
} from "react-icons/fi";

import "./OrderSuccess.css";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="ss-success-page">
        <div className="ss-success-empty">
          <FiPackage className="ss-success-empty-icon" />
          <h2>No order information found</h2>
          <p>Please visit your orders page to check your recent purchases.</p>
          <Link to="/products" className="ss-success-primary-btn">
            Continue Shopping <FiArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  const total = Number(order.total_amount || 0).toLocaleString("en-IN");

  return (
    <div className="ss-success-page">
      <div className="ss-success-container">

        <div className="ss-success-card">

          <div className="ss-success-icon-wrap">
            <FiCheckCircle className="ss-success-icon" />
          </div>

          <span className="ss-success-label">
            ORDER CONFIRMED
          </span>

          <h1>Order Placed Successfully!</h1>

          <p className="ss-success-message">
            Thank you for shopping with ShopSphere.
            Your order has been received and is being processed.
          </p>

          <div className="ss-success-confirmation">
            <FiCheck />
            <span>Your order has been confirmed</span>
          </div>

          <div className="ss-success-divider" />

          <div className="ss-success-details-heading">
            <div className="ss-success-details-icon">
              <FiPackage />
            </div>
            <div>
              <h3>Order Details</h3>
              <p>Here is a summary of your purchase.</p>
            </div>
          </div>

          <div className="ss-success-details">

            <div className="ss-success-detail-row">
              <span>
                <FiHash /> Order ID
              </span>
              <strong>#{order.id}</strong>
            </div>

            <div className="ss-success-detail-row">
              <span>
                <FiUser /> Customer
              </span>
              <strong>{order.customer_name}</strong>
            </div>

            <div className="ss-success-detail-row">
              <span>
                <FiCreditCard /> Payment Method
              </span>
              <strong>{order.payment_method}</strong>
            </div>

            <div className="ss-success-detail-row">
              <span>
                <FiClock /> Order Status
              </span>
              <span className="ss-success-status">
                {order.status}
              </span>
            </div>

          </div>

          <div className="ss-success-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>

          <div className="ss-success-actions">
            <Link to="/orders" className="ss-success-orders-btn">
              <FiPackage />
              View My Orders
              <FiArrowRight className="ss-success-btn-arrow" />
            </Link>

            <Link to="/products" className="ss-success-shopping-btn">
              <FiShoppingBag />
              Continue Shopping
            </Link>
          </div>

          <p className="ss-success-footer">
            Thank you for choosing <strong>ShopSphere</strong>.
            Happy shopping!
          </p>

        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
