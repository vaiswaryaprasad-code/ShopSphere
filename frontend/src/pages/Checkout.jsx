
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiMapPin,
  FiUser,
  FiMail,
  FiPhone,
  FiCreditCard,
  FiShoppingBag,
  FiShield,
  FiArrowLeft,
  FiCheckCircle,
  FiTruck
} from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";
import "./Checkout.css";

const API_URL = "https://shopsphere-nv7i.onrender.com/api/";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: "",
    email: "",
    phone: "",
    address: "",
    payment_method: "COD",
  });

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("customerToken");

  const headers = {
    Authorization: `Token ${token}`,
  };

  useEffect(() => {
    const fetchAddresses = async () => {
      const customerToken = localStorage.getItem("customerToken");

      if (!customerToken) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          `${API_URL}accounts/addresses/`,
          {
            headers: {
              Authorization: `Token ${customerToken}`,
            },
          }
        );

        setAddresses(response.data);

        const defaultAddress = response.data.find(
          (address) => address.is_default
        );

        if (defaultAddress) {
          selectAddress(defaultAddress);
        }
      } catch (err) {
        console.error("Address loading error:", err);
        setError("Unable to load saved addresses.");
      } finally {
        setAddressLoading(false);
      }
    };

    fetchAddresses();
  }, [navigate]);

  const selectAddress = (address) => {
    setSelectedAddress(String(address.id));

    setForm((prev) => ({
      ...prev,
      customer_name: address.full_name,
      phone: address.phone,
      address: `${address.address_line}, ${address.city}, ${address.state} - ${address.pincode}`,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    if (!form.customer_name || !form.email || !form.phone || !form.address) {
      setError("Please complete all delivery details.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // CASH ON DELIVERY
      if (form.payment_method === "COD") {
        const items = cartItems.map((item) => ({
          product_id: item.id,
          product_name: item.name,
          price: item.price,
          quantity: item.quantity,
        }));

        const response = await axios.post(
          `${API_URL}orders/my-orders/`,
          {
            ...form,
            total_amount: cartTotal,
            items,
          },
          { headers }
        );

        clearCart();

        navigate("/order-success", {
          state: { order: response.data },
        });

        return;
      }

      // ONLINE PAYMENT
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay. Check your internet connection."
        );
      }

      // Send product IDs and quantities.
      // The backend calculates the actual prices.
      const items = cartItems.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      // CREATE RAZORPAY ORDER THROUGH DJANGO
      const paymentResponse = await axios.post(
        `${API_URL}orders/create-payment/`,
        {
          ...form,
          items,
        },
        { headers }
      );

      const paymentData = paymentResponse.data;

      const options = {
        key: paymentData.razorpay_key_id,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: "ShopSphere",
        description: "ShopSphere Order Payment",
        order_id: paymentData.razorpay_order_id,

        prefill: {
          name: form.customer_name,
          email: form.email,
          contact: form.phone,
        },

        theme: {
          color: "#7047c6",
        },

        handler: async function (razorpayResponse) {
          try {
            // VERIFY PAYMENT THROUGH DJANGO
            const verificationResponse = await axios.post(
              `${API_URL}orders/verify-payment/`,
              {
                order_id: paymentData.order_id,
                razorpay_order_id:
                  razorpayResponse.razorpay_order_id,
                razorpay_payment_id:
                  razorpayResponse.razorpay_payment_id,
                razorpay_signature:
                  razorpayResponse.razorpay_signature,
              },
              { headers }
            );

            const verifiedOrder = verificationResponse.data.order;

            if (!verifiedOrder || verifiedOrder.payment_status !== "Paid") {
              throw new Error("Payment could not be verified.");
            }

            clearCart();

            navigate("/order-success", {
              state: {
                order: verifiedOrder,
              },
            });
          } catch (verificationError) {
            console.error(
              "Payment verification error:",
              verificationError
            );

            setError(
              verificationError.response?.data?.error ||
              verificationError.response?.data?.detail ||
              verificationError.message ||
              "Payment verification failed. Please contact support."
            );
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
            setError(
              "Payment was cancelled. Your cart is still available."
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setLoading(false);

        setError(
          response.error?.description ||
          "Payment failed. Please try again."
        );
      });

      razorpay.open();

    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        err.message ||
        "Unable to process your order. Please try again."
      );

      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="ss-checkout-page">
        <div className="ss-checkout-empty">
          <div className="ss-checkout-empty-icon">
            <FiShoppingBag />
          </div>
          <h3>Your cart is empty</h3>
          <p>Add some products before proceeding to checkout.</p>
          <Link to="/products" className="ss-checkout-primary-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ss-checkout-page">
      <div className="ss-checkout-container">

        <div className="ss-checkout-header">
          <div>
            <span className="ss-checkout-eyebrow">ALMOST THERE!</span>
            <h2>Secure <span>Checkout</span></h2>
            <p>Complete your delivery details to place your order.</p>
          </div>

          <div className="ss-checkout-secure-label">
            <FiShield />
            Secure Checkout
          </div>
        </div>

        <div className="ss-checkout-steps">
          <div className="ss-checkout-step completed">
            <span><FiCheckCircle /></span>
            <div>
              <strong>Shopping Cart</strong>
              <small>Completed</small>
            </div>
          </div>

          <div className="ss-checkout-step active">
            <span>2</span>
            <div>
              <strong>Checkout</strong>
              <small>Current step</small>
            </div>
          </div>

          <div className="ss-checkout-step">
            <span>3</span>
            <div>
              <strong>Confirmation</strong>
              <small>Order placement</small>
            </div>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="ss-checkout-layout">

            <div className="ss-checkout-main">

              {error && (
                <div className="ss-checkout-error">
                  {error}
                </div>
              )}

              <section className="ss-checkout-card">
                <div className="ss-checkout-section-heading">
                  <div className="ss-checkout-section-icon">
                    <FiMapPin />
                  </div>
                  <div>
                    <h4>Delivery Information</h4>
                    <p>Where should we deliver your order?</p>
                  </div>
                </div>

                <div className="ss-checkout-field">
                  <label>Select Saved Address</label>

                  {addressLoading ? (
                    <p className="ss-checkout-muted">
                      Loading saved addresses...
                    </p>
                  ) : addresses.length > 0 ? (
                    <>
                      <select
                        className="ss-checkout-input"
                        value={selectedAddress}
                        onChange={(e) => {
                          const address = addresses.find(
                            (item) => String(item.id) === e.target.value
                          );

                          if (address) {
                            selectAddress(address);
                          } else {
                            setSelectedAddress("");

                            setForm((prev) => ({
                              ...prev,
                              customer_name: "",
                              phone: "",
                              address: "",
                            }));
                          }
                        }}
                      >
                        <option value="">Choose a saved address</option>

                        {addresses.map((address) => (
                          <option key={address.id} value={address.id}>
                            {address.full_name} - {address.city}
                            {address.is_default ? " (Default)" : ""}
                          </option>
                        ))}
                      </select>

                      <small className="ss-checkout-hint">
                        Select an address to fill your delivery details.
                      </small>
                    </>
                  ) : (
                    <div className="ss-checkout-address-empty">
                      No saved addresses found.
                      <Link to="/addresses/add">Add an address</Link>
                    </div>
                  )}
                </div>

                <div className="ss-checkout-divider" />

                <div className="ss-checkout-fields-grid">
                  <div className="ss-checkout-field">
                    <label><FiUser /> Full Name</label>
                    <input
                      type="text"
                      className="ss-checkout-input"
                      name="customer_name"
                      placeholder="Enter your full name"
                      value={form.customer_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="ss-checkout-field">
                    <label><FiMail /> Email Address</label>
                    <input
                      type="email"
                      className="ss-checkout-input"
                      name="email"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="ss-checkout-field ss-checkout-full">
                    <label><FiPhone /> Phone Number</label>
                    <input
                      type="tel"
                      className="ss-checkout-input"
                      name="phone"
                      placeholder="Enter your phone number"
                      value={form.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="ss-checkout-field ss-checkout-full">
                    <label><FiMapPin /> Complete Delivery Address</label>
                    <textarea
                      className="ss-checkout-input ss-checkout-textarea"
                      rows="4"
                      name="address"
                      placeholder="House number, street, city, state and pincode"
                      value={form.address}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </section>

              <section className="ss-checkout-card">
                <div className="ss-checkout-section-heading">
                  <div className="ss-checkout-section-icon">
                    <FiCreditCard />
                  </div>
                  <div>
                    <h4>Payment Method</h4>
                    <p>Choose how you would like to pay.</p>
                  </div>
                </div>

                <div
                  className={`ss-checkout-payment-option ${
                    form.payment_method === "COD" ? "selected" : ""
                  }`}
                >
                  <div className="ss-checkout-payment-radio">
                    <input
                      type="radio"
                      name="payment_method"
                      value="COD"
                      checked={form.payment_method === "COD"}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="ss-checkout-payment-icon">
                    <FiTruck />
                  </div>

                  <div className="ss-checkout-payment-info">
                    <strong>Cash on Delivery</strong>
                    <small>Pay when your order arrives.</small>
                  </div>

                  <span className="ss-checkout-available">Available</span>
                </div>

                <div
                  className={`ss-checkout-payment-option ${
                    form.payment_method === "Online" ? "selected" : ""
                  }`}
                >
                  <div className="ss-checkout-payment-radio">
                    <input
                      type="radio"
                      name="payment_method"
                      value="Online"
                      checked={form.payment_method === "Online"}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="ss-checkout-payment-icon">
                    <FiCreditCard />
                  </div>

                  <div className="ss-checkout-payment-info">
                    <strong>Online Payment</strong>
                    <small>UPI, cards and net banking</small>
                  </div>

                  <span className="ss-checkout-available">Available</span>
                </div>
              </section>
            </div>

            <aside className="ss-checkout-summary">
              <div className="ss-checkout-summary-heading">
                <h4>Order Summary</h4>
                <span>{cartItems.length} items</span>
              </div>

              <div className="ss-checkout-summary-products">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="ss-checkout-summary-item"
                  >
                    <div className="ss-checkout-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <FiShoppingBag />
                      )}
                      <span>{item.quantity}</span>
                    </div>

                    <div className="ss-checkout-item-info">
                      <strong>{item.name}</strong>
                      <small>
                        ₹{Number(item.price).toLocaleString("en-IN")} each
                      </small>
                    </div>

                    <strong className="ss-checkout-item-price">
                      ₹{(
                        Number(item.price) * item.quantity
                      ).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="ss-checkout-summary-divider" />

              <div className="ss-checkout-total-row">
                <span>Subtotal</span>
                <strong>₹{Number(cartTotal).toLocaleString("en-IN")}</strong>
              </div>

              <div className="ss-checkout-total-row">
                <span>Delivery</span>
                <strong className="ss-checkout-free">FREE</strong>
              </div>

              <div className="ss-checkout-summary-divider" />

              <div className="ss-checkout-grand-total">
                <span>Total Amount</span>
                <strong>₹{Number(cartTotal).toLocaleString("en-IN")}</strong>
              </div>

              <button
                type="submit"
                className="ss-checkout-place-btn"
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : form.payment_method === "Online"
                    ? "Pay Now"
                    : "Place Your Order"}

                {!loading && (
                  <FiArrowLeft className="ss-checkout-btn-arrow" />
                )}
              </button>

              <div className="ss-checkout-trust">
                <FiShield />
                Your order details are securely submitted.
              </div>

              <Link to="/cart" className="ss-checkout-back-link">
                <FiArrowLeft />
                Back to Cart
              </Link>
            </aside>

          </div>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
