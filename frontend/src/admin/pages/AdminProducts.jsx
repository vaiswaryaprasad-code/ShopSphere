
import { useEffect, useState } from "react";
import axios from "axios";
import { FiPlus, FiEdit, FiTrash2, FiX } from "react-icons/fi";

const PRODUCT_API = "https://shopsphere-nv7i.onrender.com/api/admin/products/";
const CATEGORY_API = "https://shopsphere-nv7i.onrender.com/api/categories/";

function AdminProducts() {
  const [products, setProducts] = useState([]);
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

  const emptyForm = {
    name: "",
    slug: "",
    category: "",
    description: "",
    price: "",
    stock: "",
    sku: "",
    is_active: true,
    image: null
  };

  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      const [productResponse, categoryResponse] = await Promise.all([
        axios.get(PRODUCT_API, { headers: authHeaders }),
        axios.get(CATEGORY_API)
      ]);

      setProducts(productResponse.data);
      setCategories(categoryResponse.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load products or categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files[0] || null
          : value
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  };

  const openEditForm = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      slug: product.slug,
      category: String(product.category),
      description: product.description,
      price: product.price,
      stock: product.stock,
      sku: product.sku,
      is_active: product.is_active,
      image: null
    });

    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== "") {
        formData.append(key, value);
      }
    });

    try {
      const config = {
        headers: {
          ...authHeaders,
          "Content-Type": "multipart/form-data"
        }
      };

      if (editingId) {
        await axios.patch(
          `${PRODUCT_API}${editingId}/`,
          formData,
          config
        );
      } else {
        await axios.post(PRODUCT_API, formData, config);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await axios.delete(`${PRODUCT_API}${id}/`, {
        headers: authHeaders
      });

      await fetchData();
    } catch (err) {
      console.error(err);
      setError("Unable to delete product.");
    }
  };

  if (loading) {
    return <div className="container-fluid p-4">Loading products...</div>;
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Product Management</h2>
          <p className="text-muted">Manage your ShopSphere products.</p>
        </div>

        <button className="btn btn-primary" onClick={openAddForm}>
          <FiPlus className="me-2" />
          Add Product
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between mb-3">
              <h5 className="fw-bold">
                {editingId ? "Edit Product" : "Add New Product"}
              </h5>

              <button
                className="btn btn-light btn-sm"
                onClick={() => setShowForm(false)}
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Product Name</label>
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

                <div className="col-md-6">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">SKU</label>
                  <input
                    className="form-control"
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Stock</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Product Image</label>
                  <input
                    type="file"
                    className="form-control"
                    name="image"
                    accept="image/*"
                    onChange={handleChange}
                  />
                  {editingId && (
                    <small className="text-muted">
                      Leave empty to keep the existing image.
                    </small>
                  )}
                </div>

                <div className="col-12">
                  <div className="form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="productActive"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleChange}
                    />
                    <label className="form-check-label" htmlFor="productActive">
                      Active Product
                    </label>
                  </div>
                </div>

                <div className="col-12">
                  <button
                    className="btn btn-primary me-2"
                    type="submit"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Product"
                      : "Save Product"}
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
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            style={{
                              width: "45px",
                              height: "45px",
                              objectFit: "cover"
                            }}
                          />
                        )}
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.category_name}</td>
                    <td>₹{Number(product.price).toLocaleString("en-IN")}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span className={`badge ${product.is_active ? "bg-success" : "bg-secondary"}`}>
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => openEditForm(product)}
                      >
                        <FiEdit />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(product.id)}
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-muted mb-0">
            Total Products: {products.length}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminProducts;
