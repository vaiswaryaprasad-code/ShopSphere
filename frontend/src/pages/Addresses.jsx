
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import {
  FiMapPin,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiStar,
  FiArrowLeft,
  FiPhone,
  FiUser,
  FiHome,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw
} from "react-icons/fi";

import "./Addresses.css";

const API = "https://shopsphere-nv7i.onrender.com/api/accounts/addresses/";

function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionId, setActionId] = useState(null);

  const token = localStorage.getItem("customerToken");

  const headers = {
    Authorization: `Token ${token}`
  };

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        setError("Please login to view your saved addresses.");
        setAddresses([]);
        return;
      }

      const response = await axios.get(API, { headers });

      setAddresses(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
      console.error("Address loading error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load saved addresses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const deleteAddress = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    try {
      setActionId(id);
      setError("");
      setSuccess("");

      await axios.delete(`${API}${id}/`, { headers });

      setAddresses((prev) =>
        prev.filter((address) => address.id !== id)
      );

      setSuccess("Address deleted successfully.");
    } catch (err) {
      console.error("Address deletion error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to delete address."
      );
    } finally {
      setActionId(null);
    }
  };

  const setDefaultAddress = async (address) => {
    try {
      setActionId(address.id);
      setError("");
      setSuccess("");

      await axios.patch(
        `${API}${address.id}/`,
        { is_default: true },
        { headers }
      );

      await fetchAddresses();

      setSuccess("Default delivery address updated.");
    } catch (err) {
      console.error("Default address error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to update default address."
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <main className="ss-address-page">
      <div className="ss-address-container">

        <div className="ss-address-header">

          <Link to="/profile" className="ss-address-back">
            <FiArrowLeft />
            Back to Profile
          </Link>

          <div className="ss-address-heading-row">
            <div>
              <span className="ss-address-eyebrow">
                YOUR ACCOUNT
              </span>

              <h1>My Addresses</h1>

              <p>
                Manage your saved delivery addresses for a smoother
                shopping experience.
              </p>
            </div>

            <Link
              to="/addresses/add"
              className="ss-address-add-btn"
            >
              <FiPlus />
              Add New Address
            </Link>
          </div>

          {!loading && (
            <div className="ss-address-count">
              <FiMapPin />
              {addresses.length} saved{" "}
              {addresses.length === 1 ? "address" : "addresses"}
            </div>
          )}

        </div>

        {error && (
          <div className="ss-address-alert error">
            <FiAlertCircle />
            {error}
          </div>
        )}

        {success && (
          <div className="ss-address-alert success">
            <FiCheckCircle />
            {success}
          </div>
        )}

        {loading ? (
          <div className="ss-address-loading">
            <div className="spinner-border" role="status"></div>
            <p>Loading your saved addresses...</p>
          </div>
        ) : addresses.length === 0 ? (
          <section className="ss-address-empty">

            <div className="ss-address-empty-icon">
              <FiMapPin />
            </div>

            <h2>No saved addresses yet</h2>

            <p>
              Add your delivery address to make your next checkout
              quicker and easier.
            </p>

            <Link
              to="/addresses/add"
              className="ss-address-add-btn"
            >
              <FiPlus />
              Add Your First Address
            </Link>

          </section>
        ) : (
          <section className="ss-address-grid">

            {addresses.map((address) => (
              <article
                className={`ss-address-card ${
                  address.is_default ? "default" : ""
                }`}
                key={address.id}
              >

                <div className="ss-address-card-top">

                  <div className="ss-address-card-icon">
                    <FiHome />
                  </div>

                  {address.is_default ? (
                    <span className="ss-address-default-badge">
                      <FiStar />
                      Default Address
                    </span>
                  ) : (
                    <span className="ss-address-saved-badge">
                      Saved Address
                    </span>
                  )}

                </div>

                <div className="ss-address-person">
                  <FiUser />
                  <h3>{address.full_name}</h3>
                </div>

                <div className="ss-address-phone">
                  <FiPhone />
                  <span>{address.phone}</span>
                </div>

                <div className="ss-address-location">
                  <FiMapPin />
                  <p>
                    {address.address_line}, {address.city},{" "}
                    {address.state} - {address.pincode}
                  </p>
                </div>

                <div className="ss-address-card-divider"></div>

                <div className="ss-address-actions">

                  <Link
                    to={`/addresses/edit/${address.id}`}
                    className="ss-address-edit-btn"
                  >
                    <FiEdit />
                    Edit
                  </Link>

                  <button
                    type="button"
                    className="ss-address-delete-btn"
                    onClick={() => deleteAddress(address.id)}
                    disabled={actionId === address.id}
                  >
                    <FiTrash2 />
                    Delete
                  </button>

                  {!address.is_default && (
                    <button
                      type="button"
                      className="ss-address-default-btn"
                      onClick={() => setDefaultAddress(address)}
                      disabled={actionId === address.id}
                    >
                      {actionId === address.id ? (
                        <FiRefreshCw className="ss-address-spin" />
                      ) : (
                        <FiStar />
                      )}
                      Set Default
                    </button>
                  )}

                </div>

              </article>
            ))}

          </section>
        )}

      </div>
    </main>
  );
}

export default Addresses;
