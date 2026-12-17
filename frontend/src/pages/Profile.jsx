
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";


import {
  FiUser,
  FiSave,
  FiArrowLeft,
  FiLock,
  FiMapPin,
  FiMail,
  FiPhone,
  FiCamera,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiShoppingBag
} from "react-icons/fi";

import "./Profile.css";

const API = "https://shopsphere-nv7i.onrender.com";

function Profile() {
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    address: "",
    profile_image: null
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("customerToken");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setError("Please log in to view your profile.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API}/api/accounts/profile/`,
          {
            headers: {
              Authorization: `Token ${token}`
            }
          }
        );

        setProfile(response.data);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.detail ||
          "Unable to load your profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));

    setMessage("");
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size should not exceed 5 MB.");
      return;
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError("");
    setMessage("");
  };

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const formData = new FormData();

    formData.append("first_name", profile.first_name || "");
    formData.append("last_name", profile.last_name || "");
    formData.append("phone", profile.phone || "");
    formData.append("address", profile.address || "");

    if (image) {
      formData.append("profile_image", image);
    }

    try {
      const response = await axios.patch(
        `${API}/api/accounts/profile/`,
        formData,
        {
          headers: {
            Authorization: `Token ${token}`
          }
        }
      );

      setProfile(response.data);
      setImage(null);
      setPreview(null);
      setMessage("Your profile has been updated successfully!");
    } catch (err) {
      console.error(err);

      const errorData = err.response?.data;

      if (typeof errorData === "string") {
        setError(errorData);
      } else if (errorData) {
        setError(
          Object.entries(errorData)
            .map(([key, value]) => {
              return `${key}: ${
                Array.isArray(value) ? value.join(", ") : value
              }`;
            })
            .join(" | ")
        );
      } else {
        setError("Unable to update your profile. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const imageUrl = preview ||
    (profile.profile_image
      ? profile.profile_image.startsWith("http")
        ? profile.profile_image
        : `${API}${profile.profile_image}`
      : null);

  const displayName =
    `${profile.first_name || ""} ${profile.last_name || ""}`.trim();

  if (loading) {
    return (
      <div className="ss-profile-page">
        <div className="ss-profile-loading">
          <FiRefreshCw className="ss-profile-spinner" />
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile.username) {
    return (
      <div className="ss-profile-page">
        <div className="ss-profile-error-card">
          <FiAlertCircle />
          <h2>Profile Unavailable</h2>
          <p>{error || "Please log in to continue."}</p>
          <Link to="/login" className="ss-profile-primary-btn">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ss-profile-page">
      <div className="ss-profile-container">

        {/* Page Header */}
        <div className="ss-profile-heading">
          <Link to="/" className="ss-profile-back">
            <FiArrowLeft />
            Back to Home
          </Link>

          <div>
            <span className="ss-profile-eyebrow">YOUR ACCOUNT</span>
            <h1>My Profile</h1>
            <p>Manage your personal information and account settings.</p>
          </div>
        </div>

        <div className="ss-profile-layout">

          {/* Profile Sidebar */}
          <aside className="ss-profile-sidebar">
            <div className="ss-profile-avatar-section">

              <div className="ss-profile-avatar">
                {imageUrl ? (
                  <img src={imageUrl} alt="Customer profile" />
                ) : (
                  <FiUser />
                )}

                <label
                  htmlFor="profile-image"
                  className="ss-profile-camera"
                  title="Change profile picture"
                >
                  <FiCamera />
                </label>
              </div>

              <input
                id="profile-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />

              <h2>{displayName || profile.username}</h2>
              <p>@{profile.username}</p>

              <label
                htmlFor="profile-image"
                className="ss-profile-change-photo"
              >
                Change Profile Photo
              </label>

              <span className="ss-profile-photo-hint">
                JPG, PNG or WEBP · Max 5 MB
              </span>
            </div>

            <div className="ss-profile-sidebar-divider" />

            <nav className="ss-profile-navigation">
              <div className="ss-profile-nav-active">
                <FiUser />
                <span>Personal Information</span>
              </div>

              <Link to="/change-password">
                <FiLock />
                <span>Change Password</span>
              </Link>

              <Link to="/addresses">
                <FiMapPin />
                <span>Manage Addresses</span>
              </Link>

             <Link to="/orders">
  <FiShoppingBag />
  <span>My Orders</span>
</Link>
            </nav>
          </aside>

          {/* Main Profile Form */}
          <main className="ss-profile-main">

            <div className="ss-profile-form-heading">
              <div>
                <span className="ss-profile-eyebrow">ACCOUNT DETAILS</span>
                <h2>Personal Information</h2>
                <p>Update your details to keep your account up to date.</p>
              </div>

              <div className="ss-profile-heading-icon">
                <FiUser />
              </div>
            </div>

            {message && (
              <div className="ss-profile-alert success">
                <FiCheckCircle />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="ss-profile-alert error">
                <FiAlertCircle />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="ss-profile-form-section">
                <h3>Basic Information</h3>

                <div className="ss-profile-fields">
                  <div className="ss-profile-field">
                    <label htmlFor="first_name">First Name</label>
                    <input
                      id="first_name"
                      type="text"
                      name="first_name"
                      placeholder="Enter first name"
                      value={profile.first_name || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="ss-profile-field">
                    <label htmlFor="last_name">Last Name</label>
                    <input
                      id="last_name"
                      type="text"
                      name="last_name"
                      placeholder="Enter last name"
                      value={profile.last_name || ""}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="ss-profile-field">
                    <label htmlFor="username">Username</label>
                    <div className="ss-profile-input-icon">
                      <FiUser />
                      <input
                        id="username"
                        type="text"
                        value={profile.username || ""}
                        disabled
                      />
                    </div>
                    <small>Username cannot be changed.</small>
                  </div>

                  <div className="ss-profile-field">
                    <label htmlFor="email">Email Address</label>
                    <div className="ss-profile-input-icon">
                      <FiMail />
                      <input
                        id="email"
                        type="email"
                        value={profile.email || ""}
                        disabled
                      />
                    </div>
                    <small>Email address cannot be changed here.</small>
                  </div>
                </div>
              </div>

              <div className="ss-profile-form-divider" />

              <div className="ss-profile-form-section">
                <h3>Contact Information</h3>

                <div className="ss-profile-fields">
                  <div className="ss-profile-field full-width">
                    <label htmlFor="phone">Phone Number</label>
                    <div className="ss-profile-input-icon">
                      <FiPhone />
                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        placeholder="Enter phone number"
                        value={profile.phone || ""}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="ss-profile-field full-width">
                    <label htmlFor="address">Delivery Address With Pincode</label>
                    <div className="ss-profile-input-icon textarea-icon">
                      <FiMapPin />
                      <textarea
                        id="address"
                        name="address"
                        rows="4"
                        placeholder="Enter your delivery address"
                        value={profile.address || ""}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="ss-profile-form-footer">
                <button
                  type="submit"
                  className="ss-profile-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <FiRefreshCw className="ss-profile-button-spinner" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <FiSave />
                      Save Changes
                    </>
                  )}
                </button>
              </div>

            </form>
          </main>
        </div>
      </div>
    </div>
  );
}

export default Profile;
