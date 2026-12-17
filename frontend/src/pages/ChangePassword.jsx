
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FiLock, FiArrowLeft, FiSave } from "react-icons/fi";

function ChangePassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.new_password !== formData.confirm_password) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("customerToken");

      const response = await axios.post(
        "https://shopsphere-nv7i.onrender.com/api/accounts/change-password/",
        {
          old_password: formData.old_password,
          new_password: formData.new_password
        },
        {
          headers: {
            Authorization: `Token ${token}`
          }
        }
      );

      setSuccess(response.data.message);
      setFormData({
        old_password: "",
        new_password: "",
        confirm_password: ""
      });

    } catch (err) {
      const message = err.response?.data?.error;
      setError(
        Array.isArray(message) ? message.join(" ") :
        message || "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">

          <div className="card shadow border-0 rounded-4">
            <div className="card-body p-4 p-md-5">

              <Link to="/profile" className="text-decoration-none">
                <FiArrowLeft /> Back to Profile
              </Link>

              <div className="text-center mt-4 mb-4">
                <FiLock size={40} className="text-primary mb-3" />
                <h3 className="fw-bold">Change Password</h3>
                <p className="text-muted">
                  Update your account password securely.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger">{error}</div>
              )}

              {success && (
                <div className="alert alert-success">{success}</div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="old_password"
                    className="form-control"
                    value={formData.old_password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="new_password"
                    className="form-control"
                    value={formData.new_password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirm_password"
                    className="form-control"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2"
                  disabled={loading}
                >
                  <FiSave className="me-2" />
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
