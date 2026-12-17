
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiShoppingCart,
  FiZap,
  FiArrowLeft,
  FiPackage,
  FiShoppingBag,
  FiStar,
  FiEdit2,
  FiTrash2
} from "react-icons/fi";
import { useCart } from "../context/CartContext";
import "./ProductDetails.css";

const API = "https://shopsphere-nv7i.onrender.com/api/";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const token = localStorage.getItem("customerToken");

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    average_rating: 0,
    total_reviews: 0,
    rating_breakdown: {}
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingReview, setEditingReview] = useState(null);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const reviewUrl = `${API}products/${id}/reviews/`;
  const summaryUrl = `${reviewUrl}summary/`;

  const loadReviews = async () => {
    try {
      const [reviewResponse, summaryResponse] = await Promise.all([
        axios.get(reviewUrl),
        axios.get(summaryUrl)
      ]);

      setReviews(
        Array.isArray(reviewResponse.data)
          ? reviewResponse.data
          : reviewResponse.data.results || []
      );

      setSummary(summaryResponse.data);
    } catch (err) {
      console.error("Review loading error:", err);
    }
  };

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await axios.get(`${API}products/`);

        const foundProduct = response.data.find(
          (p) => p.id === Number(id)
        );

        if (foundProduct && foundProduct.is_active) {
          setProduct(foundProduct);
        } else {
          setError("Product not found.");
        }
      } catch (err) {
        console.error(err);
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
    loadReviews();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product);
    setMessage("Product added to your cart successfully!");
  };

  const handleBuyNow = () => {
    addToCart(product);
    navigate("/cart");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setReviewMessage("");
    setReviewError("");

    if (!token) {
      setReviewError("Please log in to submit a review.");
      return;
    }

    if (!comment.trim()) {
      setReviewError("Please write your review.");
      return;
    }

    setReviewLoading(true);

    try {
      const config = {
        headers: {
          Authorization: `Token ${token}`
        }
      };

      const data = {
        rating,
        comment: comment.trim()
      };

      if (editingReview) {
        await axios.put(
          `${reviewUrl}${editingReview.id}/`,
          data,
          config
        );
        setReviewMessage("Your review has been updated!");
      } else {
        await axios.post(reviewUrl, data, config);
        setReviewMessage("Your review has been submitted!");
      }

      setComment("");
      setRating(5);
      setEditingReview(null);

      await loadReviews();
    } catch (err) {
      console.error("Review submission error:", err);

      const detail = err.response?.data?.detail;
      const commentError = err.response?.data?.comment;

      setReviewError(
        detail ||
        commentError?.[0] ||
        "Unable to submit your review. Please try again."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment);
    setReviewMessage("");
    setReviewError("");

    document.getElementById("ss-review-form")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await axios.delete(
        `${reviewUrl}${reviewId}/`,
        {
          headers: {
            Authorization: `Token ${token}`
          }
        }
      );

      setReviewMessage("Your review has been deleted.");
      setReviewError("");
      setEditingReview(null);
      setComment("");
      setRating(5);

      await loadReviews();
    } catch (err) {
      console.error("Review deletion error:", err);
      setReviewError("Unable to delete your review.");
    }
  };

  const renderStars = (value, interactive = false) => (
    <div className="ss-review-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`ss-review-star ${star <= value ? "active" : ""}`}
          disabled={!interactive}
          onClick={() => interactive && setRating(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          <FiStar />
        </button>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="ss-detail-state">
        <div className="ss-detail-loader"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="ss-detail-state">
        <div className="ss-detail-error">
          <FiPackage />
          <h3>Product unavailable</h3>
          <p>{error || "Product not found."}</p>
          <Link to="/products" className="ss-detail-back">
            <FiArrowLeft /> Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ss-detail-page">
      <div className="ss-detail-container">

        <Link to="/products" className="ss-detail-breadcrumb">
          <FiArrowLeft /> Back to Products
        </Link>

        <div className="ss-detail-card">

          <div className="ss-detail-image-section">
            <div className="ss-detail-image">
              {product.image ? (
                <img src={product.image} alt={product.name} />
              ) : (
                <div className="ss-detail-placeholder">🛍️</div>
              )}
            </div>

            <span className="ss-detail-image-caption">
              <FiPackage /> Product preview
            </span>
          </div>

          <div className="ss-detail-info">

            <span className="ss-detail-category">
              {product.category_name || "ShopSphere Collection"}
            </span>

            <h1>{product.name}</h1>

            <div className="ss-detail-price">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </div>

            <div className={`ss-detail-stock ${product.stock > 0 ? "available" : "unavailable"}`}>
              <span className="ss-stock-dot"></span>
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </div>

            <div className="ss-detail-divider"></div>

            <div className="ss-detail-description">
              <h3>Product Description</h3>
              <p>
                {product.description || "No description available."}
              </p>
            </div>

            <div className="ss-detail-sku">
              <span>Product SKU</span>
              <strong>{product.sku || "Not available"}</strong>
            </div>

            {message && (
              <div className="ss-detail-success">
                {message}
                <Link to="/cart">View Cart →</Link>
              </div>
            )}

            <div className="ss-detail-actions">
              <button
                className="ss-add-cart-btn"
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
              >
                <FiShoppingCart /> Add to Cart
              </button>

              <button
                className="ss-buy-now-btn"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
              >
                <FiZap /> Buy Now
              </button>
            </div>

            <div className="ss-detail-note">
              <FiShoppingBag />
              <span>Explore more products from ShopSphere.</span>
            </div>

          </div>
        </div>

        {/* CUSTOMER REVIEWS */}
        <section className="ss-reviews-section">

          <div className="ss-reviews-heading">
            <h2>Customer Reviews</h2>
            <p>See what customers think about this product.</p>
          </div>

          <div className="ss-review-summary">

            <div className="ss-review-average">
              <strong>{Number(summary.average_rating).toFixed(1)}</strong>
              {renderStars(Math.round(summary.average_rating))}
              <span>{summary.total_reviews} reviews</span>
            </div>

            <div className="ss-review-breakdown">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.rating_breakdown?.[star] || 0;
                const percentage = summary.total_reviews
                  ? (count / summary.total_reviews) * 100
                  : 0;

                return (
                  <div className="ss-review-bar-row" key={star}>
                    <span>{star} <FiStar /></span>
                    <div className="ss-review-bar">
                      <div style={{ width: `${percentage}%` }}></div>
                    </div>
                    <span>{count}</span>
                  </div>
                );
              })}
            </div>

          </div>

          {/* REVIEW FORM */}
          <form
            id="ss-review-form"
            className="ss-review-form"
            onSubmit={handleReviewSubmit}
          >
            <h3>
              {editingReview ? "Edit Your Review" : "Write a Customer Review"}
            </h3>

            <label>Your Rating</label>
            {renderStars(rating, true)}

            <label htmlFor="ss-review-comment">Your Review</label>
            <textarea
              id="ss-review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              rows="4"
              required
            />

            {reviewMessage && (
              <p className="ss-review-success">{reviewMessage}</p>
            )}

            {reviewError && (
              <p className="ss-review-error">{reviewError}</p>
            )}

            <div className="ss-review-form-actions">
              <button
                type="submit"
                className="ss-review-submit"
                disabled={reviewLoading}
              >
                {reviewLoading
                  ? "Please wait..."
                  : editingReview
                    ? "Update Review"
                    : "Submit Review"}
              </button>

              {editingReview && (
                <button
                  type="button"
                  className="ss-review-cancel"
                  onClick={() => {
                    setEditingReview(null);
                    setComment("");
                    setRating(5);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* REVIEW LIST */}
          <div className="ss-review-list">
            <h3>What Customers Say</h3>

            {reviews.length === 0 ? (
              <p className="ss-no-reviews">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              reviews.map((review) => (
                <div className="ss-review-item" key={review.id}>

                  <div className="ss-review-item-header">
                    <div>
                      <strong>{review.customer_name}</strong>
                      {renderStars(review.rating)}
                    </div>

                    <span>
                      {new Date(review.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <p>{review.comment}</p>

                  {token && (
                    <div className="ss-review-item-actions">
                      <button
                        type="button"
                        onClick={() => handleEditReview(review)}
                      >
                        <FiEdit2 /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteReview(review.id)}
                      >
                        <FiTrash2 /> Delete
                      </button>
                    </div>
                  )}

                </div>
              ))
            )}
          </div>

        </section>

      </div>
    </div>
  );
}

export default ProductDetails;
