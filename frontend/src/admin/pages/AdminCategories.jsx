
import { useEffect, useState } from "react";
import axios from "axios";
import { FiPlus, FiEdit, FiTrash2, FiX } from "react-icons/fi";

const API = "https://shopsphere-nv7i.onrender.com/api/admin/categories/";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const adminToken = localStorage.getItem("adminToken");

  const authHeaders = {
    Authorization: `Token ${adminToken}`
  };

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    is_active: true
  });

  const fetchCategories = async () => {
    try {
      const response = await axios.get(API, {
        headers: authHeaders
      });

      setCategories(response.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      is_active: true
    });
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      is_active: category.is_active
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingId) {
        await axios.put(`${API}${editingId}/`, form, {
          headers: authHeaders
        });
      } else {
        await axios.post(API, form, {
          headers: authHeaders
        });
      }

      setShowForm(false);
      setEditingId(null);
      await fetchCategories();
    } catch (err) {
      console.error(err);
      const data = err.response?.data;

      setError(
        data ? JSON.stringify(data) : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API}${id}/`, {
        headers: authHeaders
      });

      await fetchCategories();
    } catch (err) {
      console.error(err);
      alert(
        "Unable to delete category. It may contain products. Deactivate it instead."
      );
    }
  };

  if (loading) {
    return <div className="container-fluid p-4">Loading categories...</div>;
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Category Management</h2>
          <p className="text-muted">
            Add, edit and manage product categories.
          </p>
        </div>

        <button className="btn btn-primary" onClick={openAddForm}>
          <FiPlus className="me-2" />
          Add Category
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between mb-3">
              <h5 className="fw-bold">
                {editingId ? "Edit Category" : "Add New Category"}
              </h5>

              <button
                className="btn btn-sm btn-light"
                onClick={() => setShowForm(false)}
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Category Name</label>
                  <input
                    className="form-control"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Slug</label>
                  <input
                    className="form-control"
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>

                <div className="col-12">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleChange}
                      id="categoryActive"
                    />

                    <label
                      className="form-check-label"
                      htmlFor="categoryActive"
                    >
                      Active Category
                    </label>
                  </div>
                </div>

                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-primary me-2"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Category"
                      : "Save Category"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  categories.map((category) => (
                    <tr key={category.id}>
                      <td>{category.id}</td>
                      <td><strong>{category.name}</strong></td>
                      <td>{category.slug}</td>
                      <td>
                        <span
                          className={`badge ${
                            category.is_active
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {category.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => openEditForm(category)}
                        >
                          <FiEdit />
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(category.id)}
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="text-muted mb-0">
            Total Categories: {categories.length}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminCategories;
