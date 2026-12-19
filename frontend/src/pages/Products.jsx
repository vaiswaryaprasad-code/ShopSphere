
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";

import {
  FiShoppingBag,
  FiSearch,
  FiSliders,
  FiHeart,
  FiArrowRight,
  FiLayers
} from "react-icons/fi";

import { useWishlist } from "../context/WishlistContext.jsx";
import { useCompare } from "../context/CompareContext.jsx";
import { API_URL } from "../config/api.js";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [compareMessage, setCompareMessage] = useState("");

  const { addToWishlist, removeFromWishlist, isInWishlist } =
    useWishlist();

  const {
    addToCompare,
    removeFromCompare,
    isInCompare,
    compareProducts,
    maxCompareProducts
  } = useCompare();

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "All";
  const navbarSearch = searchParams.get("search") || "";

  const normalizeCategory = (value) =>
    (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  const categoryMatches = (product, target) => {
    if (!target || target === "All") return true;

    const normalizedTarget = normalizeCategory(target);
    const normalizedName = normalizeCategory(product.category_name || "");
    const normalizedSlug = normalizeCategory(product.category_slug || "");

    return (
      normalizedName === normalizedTarget ||
      normalizedSlug === normalizedTarget ||
      (normalizedTarget.length >= 4 && normalizedName.startsWith(normalizedTarget)) ||
      (normalizedTarget.length >= 4 && normalizedSlug.startsWith(normalizedTarget))
    );
  };

  useEffect(() => {
    setSearch(navbarSearch);
  }, [navbarSearch]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/products/`);

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setProducts(data.filter((product) => product.is_active));
      } catch (err) {
        console.error("Product loading error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    "All",
    ...new Set(
      products.map((product) => product.category_name).filter(Boolean)
    )
  ];

  const selectedCategoryName =
    products.find((product) =>
      categoryMatches(product, selectedCategory)
    )?.category_name ||
    categories.find(
      (category) =>
        category !== "All" &&
        normalizeCategory(category) === normalizeCategory(selectedCategory)
    ) || "All";

  const filteredProducts = products
    .filter((product) => {
      const productName = (product.name || "").toLowerCase();

      const matchesSearch = productName.includes(search.toLowerCase());
      const matchesCategory = categoryMatches(product, selectedCategory);

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low") {
        return Number(a.price) - Number(b.price);
      }

      if (sort === "high") {
        return Number(b.price) - Number(a.price);
      }

      return 0;
    });

  const handleCategoryChange = (value) => {
    const newParams = new URLSearchParams(searchParams);

    if (value === "All") {
      newParams.delete("category");
    } else {
      newParams.set("category", value);
    }

    setSearchParams(newParams);
  };

  const handleSearchChange = (value) => {
    setSearch(value);

    const newParams = new URLSearchParams(searchParams);

    if (value.trim()) {
      newParams.set("search", value);
    } else {
      newParams.delete("search");
    }

    setSearchParams(newParams);
  };

  const handleWishlist = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleCompare = (product) => {
    setCompareMessage("");

    if (isInCompare(product.id)) {
      removeFromCompare(product.id);
      setCompareMessage(`${product.name} removed from comparison.`);
      return;
    }

    const result = addToCompare(product);
    setCompareMessage(result.message);
  };

  const clearFilters = () => {
    setSearch("");
    setSort("");
    setSearchParams({});
  };

  return (
    <main className="ss-products-page">

      <section className="ss-products-heading">
        <div>
          <span className="ss-products-eyebrow">
            <FiShoppingBag />
            THE SHOPSPHERE COLLECTION
          </span>

          <h1>
            {selectedCategoryName === "All"
              ? "Discover Products"
              : selectedCategoryName}
          </h1>

          <p>
            Find something you love from our collection of products.
          </p>
        </div>

        <div className="ss-products-heading-decoration">
          ✦
        </div>
      </section>

      <section className="ss-products-toolbar">

        <div className="ss-products-search">
          <FiSearch />

          <input
            type="text"
            placeholder="Search for products..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="ss-products-filter">
          <FiSliders />

          <select
            value={selectedCategoryName}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "All" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>

        <div className="ss-products-filter">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Sort by Price</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

      </section>

      {/* COMPARISON STATUS */}
      <div className="ss-compare-toolbar">
        <div>
          <FiLayers />
          <span>
            Compare Products ({compareProducts.length}/{maxCompareProducts})
          </span>
        </div>

        <Link to="/compare" className="ss-compare-page-link">
          View Comparison
          <FiArrowRight />
        </Link>
      </div>

      {compareMessage && (
        <p className="ss-compare-message" role="status">
          {compareMessage}
        </p>
      )}

      {!loading && !error && (
        <div className="ss-products-results">
          <p>
            Showing <strong>{filteredProducts.length}</strong> products
          </p>

          {search && (
            <span>Search: "{search}"</span>
          )}
        </div>
      )}

      {loading && (
        <div className="ss-products-message">
          <div className="spinner-border" role="status"></div>
          <p>Finding something special for you...</p>
        </div>
      )}

      {error && (
        <div className="ss-products-error">
          {error}
        </div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <section className="ss-products-grid">

          {filteredProducts.map((product) => (
            <article className="ss-product-card" key={product.id}>

              <div className="ss-product-card-image">

                <Link to={`/products/${product.id}`}>
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="ss-product-placeholder">
                      <FiShoppingBag />
                      <span>ShopSphere</span>
                    </div>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={(e) => handleWishlist(e, product)}
                  className={`ss-product-wishlist ${
                    isInWishlist(product.id) ? "active" : ""
                  }`}
                  aria-label={
                    isInWishlist(product.id)
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                >
                  <FiHeart
                    fill={
                      isInWishlist(product.id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>

                {product.stock <= 0 && (
                  <span className="ss-product-out-stock">
                    Out of Stock
                  </span>
                )}

              </div>

              <div className="ss-product-card-content">

                <span className="ss-product-category">
                  {product.category_name || "ShopSphere Collection"}
                </span>

                <Link
                  to={`/products/${product.id}`}
                  className="ss-product-title"
                >
                  {product.name}
                </Link>

                <div className="ss-product-price-row">
                  <strong>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </strong>

                  <span
                    className={
                      product.stock > 0
                        ? "ss-product-stock available"
                        : "ss-product-stock unavailable"
                    }
                  >
                    {product.stock > 0 ? "In Stock" : "Unavailable"}
                  </span>
                </div>

                <button
                  type="button"
                  className={`ss-product-compare-btn ${
                    isInCompare(product.id) ? "active" : ""
                  }`}
                  onClick={() => handleCompare(product)}
                >
                  <FiLayers />
                  {isInCompare(product.id) ? "Added to Compare" : "Compare"}
                </button>

                <Link
                  to={`/products/${product.id}`}
                  className="ss-product-view-btn"
                >
                  View Details
                  <FiArrowRight />
                </Link>

              </div>
            </article>
          ))}

        </section>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="ss-products-empty">

          <div className="ss-products-empty-icon">
            <FiShoppingBag />
          </div>

          <h2>No products found</h2>

          <p>
            Try another search term or select a different category.
          </p>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>

        </div>
      )}

    </main>
  );
}

export default Products;
