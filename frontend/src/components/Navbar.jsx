
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import {
  FiShoppingCart,
  FiUser,
  FiSearch,
  FiLogOut,
  FiHeart,
  FiPackage,
  FiMenu,
  FiX
} from "react-icons/fi";

import { API_URL } from "../config/api.js";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("customerToken");
    const savedUsername = localStorage.getItem("customerUsername");

    setIsLoggedIn(!!token);
    setUsername(savedUsername || "");
    setMobileMenuOpen(false);
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();

    const search = searchValue.trim();

    if (!search) {
      navigate("/products");
      return;
    }

    navigate(`/products?search=${encodeURIComponent(search)}`);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("customerToken");

    try {
      await axios.post(
        `${API_URL}/accounts/logout/`,
        {},
        {
          headers: {
            Authorization: `Token ${token}`
          }
        }
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("customerToken");
      localStorage.removeItem("customerUsername");

      setIsLoggedIn(false);
      setUsername("");
      setMobileMenuOpen(false);

      navigate("/");
    }
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="ss-header">

      {/* Announcement Bar */}
      <div className="ss-announcement">

      </div>

      {/* Main Header */}
      <div className="ss-main-header">
        <div className="ss-header-container">

          {/* Animated Brand */}
          <Link
            to="/"
            className="ss-brand"
            onClick={closeMobileMenu}
          >
            <span className="ss-brand-icon">
              <FiShoppingCart />
              <span className="ss-brand-sparkle">✦</span>
            </span>

            <span className="ss-brand-text">
              <span className="ss-brand-name">
                Shop<span>Sphere</span>
              </span>
              <small>SHOP SMART. LIVE BETTER.</small>
            </span>
          </Link>

          {/* Search Bar */}
          <form className="ss-search" onSubmit={handleSearch}>
            <FiSearch className="ss-search-icon" />

            <input
              type="search"
              placeholder="Search products, brands and more..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              aria-label="Search products"
            />

            <button type="submit" aria-label="Search">
              Search
            </button>
          </form>

          {/* Header Actions */}
          <div className="ss-header-actions">

            {isLoggedIn ? (
              <div className="ss-account-group">

                <span className="ss-account-welcome">
                  Hello, {username || "Customer"}
                </span>

                <Link to="/profile" className="ss-header-action">
                  <FiUser />
                  <span>My Account</span>
                </Link>

                <button
                  type="button"
                  className="ss-header-action ss-logout"
                  onClick={handleLogout}
                >
                  <FiLogOut />
                  <span>Logout</span>
                </button>

              </div>
            ) : (
              <Link to="/login" className="ss-header-action">
                <FiUser />
                <span>
                  <small>Welcome</small>
                  Sign In
                </span>
              </Link>
            )}

            <Link to="/wishlist" className="ss-header-action">
              <FiHeart />
              <span>Wishlist</span>
            </Link>

            <Link to="/cart" className="ss-cart-action">
              <FiShoppingCart />
              <span>Cart</span>
            </Link>

          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="ss-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls="ss-category-navigation"
          >
            {mobileMenuOpen ? <FiX /> : <FiMenu />}
          </button>

        </div>
      </div>

      {/* Category Navigation */}
      <nav
        id="ss-category-navigation"
        className={`ss-category-nav ${mobileMenuOpen ? "ss-nav-open" : ""}`}
      >
        <div className="ss-category-container">

          <Link to="/" onClick={closeMobileMenu}>
            Home
          </Link>

          <Link to="/products" onClick={closeMobileMenu}>
            All Products
          </Link>

          <Link
            to="/products?category=electronics"
            onClick={closeMobileMenu}
          >
            Electronics
          </Link>

          <Link
            to="/products?category=fashion"
            onClick={closeMobileMenu}
          >
            Fashion
          </Link>

          <Link
            to="/products?category=beauty"
            onClick={closeMobileMenu}
          >
            Beauty
          </Link>

          <Link
            to="/products?category=home-living"
            onClick={closeMobileMenu}
          >
            Home & Living
          </Link>

          <Link
            to="/products?category=Sports-fitness"
            onClick={closeMobileMenu}
          >
            Sports & Fitness
          </Link>

          <Link to="/orders" onClick={closeMobileMenu}>
            <FiPackage /> My Orders
          </Link>

          {!isLoggedIn && (
            <Link
              to="/register"
              className="ss-register-link"
              onClick={closeMobileMenu}
            >
              Create Account
            </Link>
          )}

          {isLoggedIn && (
            <button
              type="button"
              className="ss-mobile-logout"
              onClick={handleLogout}
            >
              <FiLogOut /> Logout
            </button>
          )}

        </div>
      </nav>

    </header>
  );
}

export default Navbar;
