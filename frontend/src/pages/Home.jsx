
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
  FiZap,
  FiChevronLeft,
  FiChevronRight
} from "react-icons/fi";
import { useWishlist } from "../context/WishlistContext.jsx";
import { API_URL } from "../config/api.js";
import "./Home.css";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  const { addToWishlist, removeFromWishlist, isInWishlist } =
    useWishlist();

  // Promotional slides
  const slides = [
    {
      eyebrow: "STYLE THAT SPEAKS",
      title: "Discover Your",
      highlight: "Perfect Style.",
      description:
        "Explore the latest fashion trends and find pieces that express your personality.",
      button: "Explore Fashion",
      category: "Fashion",
      image:
        "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1400&q=85",
      theme: "fashion"
    },
    {
      eyebrow: "TECHNOLOGY FOR EVERYDAY",
      title: "Upgrade Your",
      highlight: "Digital Life.",
      description:
        "Discover smart gadgets and exciting electronics designed for your lifestyle.",
      button: "Explore Electronics",
      category: "Electronics",
      image:
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1400&q=85",
      theme: "electronics"
    },
    {
      eyebrow: "BEAUTY BEGINS WITH YOU",
      title: "Feel Beautiful.",
      highlight: "Feel Confident.",
      description:
        "Discover your everyday beauty and personal care essentials.",
      button: "Explore Beauty",
      category: "Beauty & Personal Care",
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1400&q=85",
      theme: "beauty"
    },
    {
      eyebrow: "MAKE YOUR SPACE SPECIAL",
      title: "Love Your",
      highlight: "Living Space.",
      description:
        "Explore beautiful home essentials and thoughtful additions for your space.",
      button: "Explore Home Decor",
      category: "Home & Living",
      image:
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1400&q=85",
      theme: "home"
    }
  ];

  // Automatic slider transition
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((previous) => (previous + 1) % slides.length);
  };

  const previousSlide = () => {
    setCurrentSlide(
      (previous) => (previous - 1 + slides.length) % slides.length
    );
  };

  const categories = [
    {
      name: "Electronics",
      subtitle: "Smart gadgets & more",
      image:
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700",
      color: "#e9e2ff"
    },
    {
      name: "Fashion",
      subtitle: "Discover your style",
      image:
        "https://images.unsplash.com/photo-1445205170230-053b83016050?w=700",
      color: "#ffe9ef"
    },
    {
      name: "Beauty & Personal Care",
      subtitle: "Your everyday essentials",
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700",
      color: "#ffe9e2"
    },
    {
      name: "Home & Living",
      subtitle: "Make your space beautiful",
      image:
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",
      color: "#e4f2eb"
    },
    {
      name: "Sports & Fitness",
      subtitle: "Move better, feel better",
      image:
        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=700",
      color: "#e4edff"
    },
    {
      name: "Books & Stationery",
      subtitle: "Ideas start here",
      image:
        "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700",
      color: "#fff2d9"
    }
  ];

  const benefits = [
    {
      icon: <FiTruck />,
      title: "Reliable Delivery",
      description:
        "Get your favourite products delivered to your doorstep."
    },
    {
      icon: <FiShield />,
      title: "Secure Shopping",
      description:
        "Enjoy a safe and reliable shopping experience."
    },
    {
      icon: <FiCreditCard />,
      title: "Easy Checkout",
      description:
        "A simple and convenient ordering experience."
    },
    {
      icon: <FiHeadphones />,
      title: "Customer Support",
      description:
        "We're here whenever you need assistance."
    }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Kochi",
      review:
        "Amazing shopping experience! The website is easy to use and the collection is great.",
      rating: 5,
      initial: "P"
    },
    {
      name: "Rahul Menon",
      location: "Alappuzha",
      review:
        "I enjoyed browsing the products. The shopping experience was smooth and convenient.",
      rating: 5,
      initial: "R"
    },
    {
      name: "Ananya Das",
      location: "Thiruvananthapuram",
      review:
        "A beautiful website with a good range of products. Looking forward to shopping again!",
      rating: 4,
      initial: "A"
    }
  ];

  // Fetch products
  useEffect(() => {
    axios
      .get(`${API_URL}/products/`)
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
        <span>
          Discover something new. Shop your favourites at ShopSphere!
        </span>
        <Link to="/products">
          Explore Now <FiArrowRight />
        </Link>
      </div>

      {/* Automatic Promotional Slider */}
      <section
        className="shop-hero-slider"
        aria-label="ShopSphere promotional offers"
      >
        {slides.map((slide, index) => (
          <div
            key={slide.theme}
            className={`shop-hero-slide ${
              currentSlide === index ? "active" : ""
            }`}
            aria-hidden={currentSlide !== index}
          >
            <div className="shop-hero-content">
              <span className="shop-hero-label">
                <FiTag /> {slide.eyebrow}
              </span>

              <h1>
                {slide.title}
                <br />
                <span>{slide.highlight}</span>
              </h1>

              <p>{slide.description}</p>

              <Link
                to={`/products?category=${encodeURIComponent(
                  slide.category
                )}`}
                className="shop-hero-btn"
                tabIndex={currentSlide === index ? 0 : -1}
              >
                {slide.button} <FiArrowRight />
              </Link>

              <div className="shop-hero-trust">
                <span>
                  <FiShield /> Secure Shopping
                </span>
                <span>
                  <FiTruck /> Doorstep Delivery
                </span>
              </div>
            </div>

            <div className="shop-hero-image">
              <img
                src={slide.image}
                alt={`${slide.category} promotional banner`}
              />
            </div>
          </div>
        ))}

        {/* Previous Button */}
        <button
          type="button"
          className="shop-slider-arrow shop-slider-prev"
          onClick={previousSlide}
          aria-label="Previous slide"
        >
          <FiChevronLeft />
        </button>

        {/* Next Button */}
        <button
          type="button"
          className="shop-slider-arrow shop-slider-next"
          onClick={nextSlide}
          aria-label="Next slide"
        >
          <FiChevronRight />
        </button>

        {/* Slider Dots */}
        <div className="shop-slider-dots">
          {slides.map((slide, index) => (
            <button
              key={slide.theme}
              type="button"
              className={`shop-slider-dot ${
                currentSlide === index ? "active" : ""
              }`}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={currentSlide === index ? "true" : undefined}
            />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="purple-section purple-category-section">
        <div className="purple-section-heading">
          <div>
            <span className="purple-eyebrow">
              EXPLORE OUR COLLECTION
            </span>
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
            <span className="purple-eyebrow">
              HANDPICKED FOR YOU
            </span>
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
                <article
                  className="purple-product-card"
                  key={product.id}
                >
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
                      {product.category_name ||
                        "ShopSphere Collection"}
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

                      <span
                        className={`purple-stock ${
                          product.stock > 0
                            ? "available"
                            : "unavailable"
                        }`}
                      >
                        {product.stock > 0
                          ? "In Stock"
                          : "Unavailable"}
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
              <p>
                Our collection will appear here once products are available.
              </p>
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
          <span className="purple-eyebrow">
            THE SHOPSPHERE EXPERIENCE
          </span>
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
          <p>
            We make your shopping experience simple and convenient.
          </p>
        </div>

        <div className="purple-benefit-grid">
          {benefits.map((benefit) => (
            <div
              className="purple-benefit-card"
              key={benefit.title}
            >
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
          <span className="purple-eyebrow">
            CUSTOMER EXPERIENCES
          </span>
          <h2>What shoppers say.</h2>
          <p>Feedback from our shopping community.</p>
        </div>

        <div className="purple-review-grid">
          {testimonials.map((review) => (
            <article
              className="purple-review-card"
              key={review.name}
            >
              <div className="purple-review-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar
                    key={i}
                    fill={
                      i < review.rating ? "currentColor" : "none"
                    }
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
          <p>
            Discover more products and find something you love.
          </p>
        </div>

        <Link to="/products" className="purple-primary-btn">
          Shop Now <FiArrowRight />
        </Link>
      </section>

    </main>
  );
}

export default Home;
