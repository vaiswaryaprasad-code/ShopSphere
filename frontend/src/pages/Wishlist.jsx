
import { Link } from "react-router-dom";
import {
  FiHeart,
  FiTrash2,
  FiShoppingBag,
  FiArrowRight
} from "react-icons/fi";
import { useWishlist } from "../context/WishlistContext.jsx";
import "./Wishlist.css";

function Wishlist() {
  const { wishlistItems, removeFromWishlist } = useWishlist();

  return (
    <div className="ss-wishlist-page">
      <div className="ss-wishlist-container">

        <div className="ss-wishlist-header">
          <div>
            <span className="ss-wishlist-eyebrow">YOUR COLLECTION</span>
            <h2>
              My <span>Wishlist</span>
              <FiHeart className="ss-wishlist-title-icon" />
            </h2>
            <p>Your favourite products, all in one place.</p>
          </div>

          {wishlistItems.length > 0 && (
            <span className="ss-wishlist-count">
              {wishlistItems.length} Saved Products
            </span>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="ss-wishlist-empty">
            <div className="ss-wishlist-empty-icon">
              <FiHeart />
            </div>

            <h3>Your wishlist is waiting!</h3>
            <p>
              You haven't saved any products yet.
              Explore our collection and find something you love.
            </p>

            <Link to="/products" className="ss-wishlist-explore-btn">
              <FiShoppingBag />
              Explore Products
              <FiArrowRight />
            </Link>
          </div>
        ) : (
          <div className="ss-wishlist-grid">
            {wishlistItems.map((product) => (
              <div className="ss-wishlist-card" key={product.id}>

                <div className="ss-wishlist-image-wrap">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="ss-wishlist-image"
                    />
                  ) : (
                    <div className="ss-wishlist-placeholder">
                      <FiShoppingBag />
                    </div>
                  )}

                  <button
                    className="ss-wishlist-remove-icon"
                    onClick={() => removeFromWishlist(product.id)}
                    title="Remove from wishlist"
                    aria-label={`Remove ${product.name} from wishlist`}
                  >
                    <FiTrash2 />
                  </button>
                </div>

                <div className="ss-wishlist-card-body">
                  <p className="ss-wishlist-category">
                    {product.category_name || "ShopSphere Collection"}
                  </p>

                  <h5>{product.name}</h5>

                  <div className="ss-wishlist-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </div>

                  <Link
                    to={`/products/${product.id}`}
                    className="ss-wishlist-view-btn"
                  >
                    View Details
                    <FiArrowRight />
                  </Link>

                  <button
                    className="ss-wishlist-remove-btn"
                    onClick={() => removeFromWishlist(product.id)}
                  >
                    <FiTrash2 />
                    Remove from Wishlist
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Wishlist;
