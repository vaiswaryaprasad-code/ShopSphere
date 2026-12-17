
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FiArrowLeft, FiSave } from "react-icons/fi";
import "./AddressForm.css";
function AddressForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const token = localStorage.getItem("customerToken");

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address_line: "",
    city: "",
    state: "",
    pincode: "",
    is_default: false
  });

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing) return;

    const fetchAddress = async () => {
      try {
        const response = await axios.get(
          `https://shopsphere-nv7i.onrender.com/api/accounts/addresses/${id}/`,
          {
            headers: { Authorization: `Token ${token}` }
          }
        );

        setFormData({
          full_name: response.data.full_name,
          phone: response.data.phone,
          address_line: response.data.address_line,
          city: response.data.city,
          state: response.data.state,
          pincode: response.data.pincode,
          is_default: response.data.is_default
        });
      } catch (err) {
        setError("Unable to load address.");
      } finally {
        setLoading(false);
      }
    };

    fetchAddress();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const config = {
        headers: { Authorization: `Token ${token}` }
      };

      if (isEditing) {
        await axios.patch(
          `https://shopsphere-nv7i.onrender.com/api/accounts/addresses/${id}/`,
          formData,
          config
        );
      } else {
        await axios.post(
          "https://shopsphere-nv7i.onrender.com/api/accounts/addresses/",
          formData,
          config
        );
      }

      navigate("/addresses");
    } catch (err) {
      setError(
        JSON.stringify(err.response?.data || "Unable to save address.")
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="container py-5">Loading address...</div>;
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">

          <div className="card border-0 shadow rounded-4">
            <div className="card-body p-4 p-md-5">

              <Link to="/addresses" className="text-decoration-none">
                <FiArrowLeft /> Back to Addresses
              </Link>

              <h3 className="fw-bold mt-4 mb-4">
                {isEditing ? "Edit Address" : "Add New Address"}
              </h3>

              {error && (
                <div className="alert alert-danger">{error}</div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    className="form-control"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Address
                  </label>
                  <textarea
                    name="address_line"
                    className="form-control"
                    rows="3"
                    value={formData.address_line}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      className="form-control"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      className="form-control"
                      value={formData.state}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    className="form-control"
                    value={formData.pincode}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-check mb-4">
                  <input
                    type="checkbox"
                    name="is_default"
                    className="form-check-input"
                    id="defaultAddress"
                    checked={formData.is_default}
                    onChange={handleChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="defaultAddress"
                  >
                    Set as default address
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2"
                  disabled={saving}
                >
                  <FiSave className="me-2" />
                  {saving ? "Saving..." : "Save Address"}
                </button>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AddressForm;
