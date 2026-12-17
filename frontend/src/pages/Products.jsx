
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";

import {
  FiShoppingBag,
  FiSearch,
  FiSliders,
  FiHeart,
  FiArrowRight
} from "react-icons/fi";

import { useWishlist } from "../context/WishlistContext.jsx";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");

  const { addToWishlist, removeFromWishlist, isInWishlist } =
    useWishlist();

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "All";
  const navbarSearch = searchParams.get("search") || "";

  const normalizeCategory = (value) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");

  // Sync navbar search with product search
  useEffect(() => {
    setSearch(navbarSearch);
  }, [navbarSearch]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          "https://shopsphere-nv7i.onrender.com/api/products/"
        );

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

  // Available categories
  const categories = [
    "All",
    ...new Set(
      products.map((product) => product.category_name).filter(Boolean)
    )
  ];

  const selectedCategoryName =
    categories.find(
      (category) =>
        category !== "All" &&
        normalizeCategory(category) ===
          normalizeCategory(selectedCategory)
    ) || "All";

  // Filter and sort products
  const filteredProducts = products
    .filter((product) => {
      const productName = (product.name || "").toLowerCase();

      const matchesSearch = productName.includes(
        search.toLowerCase()
      );

      const matchesCategory =
        selectedCategory === "All" ||
        normalizeCategory(product.category_name || "") ===
          normalizeCategory(selectedCategory);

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

  // Category filter
  const handleCategoryChange = (value) => {
    const newParams = new URLSearchParams(searchParams);

    if (value === "All") {
      newParams.delete("category");
    } else {
      newParams.set("category", value);
    }

    setSearchParams(newParams);
  };

  // Search filter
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

  // Wishlist toggle
  const handleWishlist = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setSort("");
    setSearchParams({});
  };

  return (
    <main className="ss-products-page">

      {/* PAGE HEADING */}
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

      {/* SEARCH AND FILTERS */}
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
                {category === "All"
                  ? "All Categories"
                  : category}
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

      {/* RESULTS COUNT */}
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

      {/* LOADING */}
      {loading && (
        <div className="ss-products-message">
          <div className="spinner-border" role="status"></div>
          <p>Finding something special for you...</p>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="ss-products-error">
          {error}
        </div>
      )}

      {/* PRODUCT GRID */}
      {!loading && !error && filteredProducts.length > 0 && (
        <section className="ss-products-grid">

          {filteredProducts.map((product) => (
            <article
              className="ss-product-card"
              key={product.id}
            >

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
                  {product.category_name ||
                    "ShopSphere Collection"}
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
                    {product.stock > 0
                      ? "In Stock"
                      : "Unavailable"}
                  </span>
                </div>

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

      {/* EMPTY STATE */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className="ss-products-empty">

          <div className="ss-products-empty-icon">
            <FiShoppingBag />
          </div>

          <h2>No products found</h2>

          <p>
            Try another search term or select a different category.
          </p>

          <button
            type="button"
            onClick={clearFilters}
          >
            Clear Filters
          </button>

        </div>
      )}

    </main>
  );
}

export default Products;
