
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  FiHeart,
  FiArrowRight,
  FiTruck,
  FiShield,
  FiCreditCard,
  FiHeadphones,
  FiStar,
  FiShoppingBag,
  FiTag,
  FiZap
} from "react-icons/fi";
import { useWishlist } from "../context/WishlistContext.jsx";
import "./Home.css";
import { useRef } from "react";
function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const categories = [
    {
      name: "Electronics",
      subtitle: "Smart gadgets & more",
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700",
      color: "#e9e2ff"
    },
    {
      name: "Fashion",
      subtitle: "Discover your style",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=700",
      color: "#ffe9ef"
    },
    {
      name: "Beauty & Personal Care",
      subtitle: "Your everyday essentials",
      image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700",
      color: "#ffe9e2"
    },
    {
      name: "Home & Living",
      subtitle: "Make your space beautiful",
      image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",
      color: "#e4f2eb"
    },
    {
      name: "Sports & Fitness",
      subtitle: "Move better, feel better",
      image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=700",
      color: "#e4edff"
    },
    {
      name: "Books & Stationery",
      subtitle: "Ideas start here",
      image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700",
      color: "#fff2d9"
    }
  ];

  const benefits = [
    {
      icon: <FiTruck />,
      title: "Reliable Delivery",
      description: "Get your favourite products delivered to your doorstep."
    },
    {
      icon: <FiShield />,
      title: "Secure Shopping",
      description: "Enjoy a safe and reliable shopping experience."
    },
    {
      icon: <FiCreditCard />,
      title: "Easy Checkout",
      description: "A simple and convenient ordering experience."
    },
    {
      icon: <FiHeadphones />,
      title: "Customer Support",
      description: "We're here whenever you need assistance."
    }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Kochi",
      review: "Amazing shopping experience! The website is easy to use and the collection is great.",
      rating: 5,
      initial: "P"
    },
    {
      name: "Rahul Menon",
      location: "Alappuzha",
      review: "I enjoyed browsing the products. The shopping experience was smooth and convenient.",
      rating: 5,
      initial: "R"
    },
    {
      name: "Ananya Das",
      location: "Thiruvananthapuram",
      review: "A beautiful website with a good range of products. Looking forward to shopping again!",
      rating: 4,
      initial: "A"
    }
  ];

  useEffect(() => {
    axios
      .get("https://shopsphere-nv7i.onrender.com/api/products/")
      .then((response) => {
        setProducts(
          response.data.filter((product) => product.is_active)
        );
        setLoading(false);
      })
      .catch((err) => {
        console.error("Product API error:", err);
        setError("Unable to load products. Please check your backend.");
        setLoading(false);
      });
  }, []);

  const handleWishlist = (product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <main className="purple-home">

      {/* Promotional Strip */}
      <div className="purple-promo-strip">
        <FiZap />
        <span>Discover something new. Shop your favourites at ShopSphere!</span>
        <Link to="/products">Explore Now <FiArrowRight /></Link>
      </div>

      {/* Hero Section */}
      <section className="purple-hero">
        <div className="purple-hero-content">
          <span className="purple-hero-label">
            <FiTag /> YOUR WORLD OF SHOPPING
          </span>

          <h1>
            Everything you love.
            <br />
            <span>All in one place.</span>
          </h1>

          <p>
            Explore exciting products across your favourite categories.
            Discover more, shop smarter and enjoy every moment.
          </p>

          <div className="purple-hero-buttons">
            <Link to="/products" className="purple-primary-btn">
              Start Shopping <FiArrowRight />
            </Link>

            
          </div>

          <div className="purple-hero-trust">
            <div>
              <FiShield />
              <span>Easy Shopping</span>
            </div>
            <div>
              <FiTruck />
              <span>Doorstep Delivery</span>
            </div>
          </div>
        </div>

        <div className="purple-hero-visual">
          <img
            src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1200"
            alt="Shopping products and shopping bags"
          />

          <div className="purple-floating-card">
            <div className="purple-floating-icon">
              <FiShoppingBag />
            </div>
            <div>
              <strong>Your next favourite</strong>
              <span>is waiting for you!</span>
            </div>
          </div>

          <div className="purple-hero-decoration"></div>
        </div>
      </section>

      {/* Categories */}
      <section className="purple-section purple-category-section">
        <div className="purple-section-heading">
          <div>
            <span className="purple-eyebrow">EXPLORE OUR COLLECTION</span>
            <h2>Shop by Category</h2>
            <p>Find exactly what you're looking for.</p>
          </div>

          <Link to="/products" className="purple-view-link">
            View All <FiArrowRight />
          </Link>
        </div>

        <div className="purple-category-grid">
          {categories.map((category) => (
            <Link
              to={`/products?category=${encodeURIComponent(category.name)}`}
              className="purple-category-card"
              key={category.name}
            >
              <div
                className="purple-category-image"
                style={{ backgroundColor: category.color }}
              >
                <img src={category.image} alt={category.name} />
                <span className="purple-category-arrow">
                  <FiArrowRight />
                </span>
              </div>

              <div className="purple-category-info">
                <h3>{category.name}</h3>
                <p>{category.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="purple-section purple-featured-section">
        <div className="purple-section-heading">
          <div>
            <span className="purple-eyebrow">HANDPICKED FOR YOU</span>
            <h2>Popular Products</h2>
            <p>Explore products worth adding to your collection.</p>
          </div>

          <Link to="/products" className="purple-view-link">
            View All Products <FiArrowRight />
          </Link>
        </div>

        {loading && (
          <div className="purple-message">
            <div className="spinner-border" role="status"></div>
            <p>Loading amazing products...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-danger text-center">
            {error}
          </div>
        )}

        {!loading && !error && (
          products.length > 0 ? (
            <div className="purple-product-grid">
              {products.slice(0, 8).map((product) => (
                <article className="purple-product-card" key={product.id}>
                  <div className="purple-product-image">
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
                        <div className="purple-product-placeholder">
                          <FiShoppingBag />
                          <span>ShopSphere</span>
                        </div>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleWishlist(product)}
                      className={`purple-wishlist-btn ${
                        isInWishlist(product.id) ? "active" : ""
                      }`}
                      aria-label="Toggle wishlist"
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
                      <span className="purple-stock-label">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <div className="purple-product-info">
                    <span className="purple-product-category">
                      {product.category_name || "ShopSphere Collection"}
                    </span>

                    <Link
                      to={`/products/${product.id}`}
                      className="purple-product-name"
                    >
                      {product.name}
                    </Link>

                    <div className="purple-product-price-row">
                      <strong>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </strong>

                      <span className={`purple-stock ${
                        product.stock > 0 ? "available" : "unavailable"
                      }`}>
                        {product.stock > 0 ? "In Stock" : "Unavailable"}
                      </span>
                    </div>

                    <Link
                      to={`/products/${product.id}`}
                      className="purple-product-details"
                    >
                      View Product <FiArrowRight />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="purple-empty">
              <FiShoppingBag />
              <h3>Products coming soon!</h3>
              <p>Our collection will appear here once products are available.</p>
              <Link to="/products" className="purple-primary-btn">
                Browse Products <FiArrowRight />
              </Link>
            </div>
          )
        )}
      </section>

      {/* Promotional Banner */}
      <section className="purple-offer-banner">
        <div className="purple-offer-content">
          <span className="purple-eyebrow">THE SHOPSPHERE EXPERIENCE</span>
          <h2>
            More choices.
            <br />
            More possibilities.
          </h2>
          <p>
            Discover a collection designed to make everyday shopping
            easier and more enjoyable.
          </p>
          <Link to="/products" className="purple-offer-btn">
            Explore the Collection <FiArrowRight />
          </Link>
        </div>

        <div className="purple-offer-image">
          <img
            src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1000"
            alt="Shopping experience"
          />
        </div>
      </section>

      {/* Benefits */}
      <section className="purple-section purple-benefits-section">
        <div className="purple-centered-heading">
          <span className="purple-eyebrow">WHY SHOPSPHERE?</span>
          <h2>A better way to shop.</h2>
          <p>We make your shopping experience simple and convenient.</p>
        </div>

        <div className="purple-benefit-grid">
          {benefits.map((benefit) => (
            <div className="purple-benefit-card" key={benefit.title}>
              <div className="purple-benefit-icon">
                {benefit.icon}
              </div>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="purple-section purple-reviews-section">
        <div className="purple-centered-heading">
          <span className="purple-eyebrow">CUSTOMER EXPERIENCES</span>
          <h2>What shoppers say.</h2>
          <p>Feedback from our shopping community.</p>
        </div>

        <div className="purple-review-grid">
          {testimonials.map((review) => (
            <article className="purple-review-card" key={review.name}>
              <div className="purple-review-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar
                    key={i}
                    fill={i < review.rating ? "currentColor" : "none"}
                  />
                ))}
              </div>

              <p>"{review.review}"</p>

              <div className="purple-review-customer">
                <div className="purple-review-avatar">
                  {review.initial}
                </div>
                <div>
                  <strong>{review.name}</strong>
                  <span>{review.location}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="purple-final-cta">
        <div>
          <span className="purple-eyebrow">READY TO EXPLORE?</span>
          <h2>Your next favourite is just a click away.</h2>
          <p>Discover more products and find something you love.</p>
        </div>

        <Link to="/products" className="purple-primary-btn">
          Shop Now <FiArrowRight />
        </Link>
      </section>

    </main>
  );
}

export default Home;
