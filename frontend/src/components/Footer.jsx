
import { Link } from "react-router-dom";
import {
  FiShoppingBag,
  FiMail,
  FiInstagram,
  FiFacebook,
  FiTwitter,
  FiPhone,
  FiMapPin,
  FiClock,
  FiHeadphones
} from "react-icons/fi";

function Footer() {
  return (
    <footer className="bg-dark text-light pt-5 pb-3 mt-5">
      <div className="container">
        <div className="row g-4">

          {/* Brand */}
          <div className="col-lg-3 col-md-6">
            <h4 className="fw-bold mb-3">
              <FiShoppingBag className="me-2" />
              ShopSphere
            </h4>

            <p className="text-secondary">
              Your one-stop destination for quality products.
              Discover great deals and enjoy a convenient
              online shopping experience.
            </p>

            <div className="d-flex gap-3 mt-3">
              <a
                href="https://www.instagram.com/"
                className="text-light fs-5"
                aria-label="Instagram"
                target="_blank"
                rel="noreferrer"
              >
                <FiInstagram />
              </a>

              <a
                href="https://www.facebook.com/"
                className="text-light fs-5"
                aria-label="Facebook"
                target="_blank"
                rel="noreferrer"
              >
                <FiFacebook />
              </a>

              <a
                href="https://www.twitter.com/"
                className="text-light fs-5"
                aria-label="Twitter"
                target="_blank"
                rel="noreferrer"
              >
                <FiTwitter />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6">
            <h5 className="fw-bold mb-3">Quick Links</h5>

            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className="text-secondary text-decoration-none">
                  Home
                </Link>
              </li>

              <li className="mb-2">
                <Link to="/products" className="text-secondary text-decoration-none">
                  All Products
                </Link>
              </li>

              <li className="mb-2">
                <Link to="/wishlist" className="text-secondary text-decoration-none">
                  Wishlist
                </Link>
              </li>

              <li className="mb-2">
                <Link to="/cart" className="text-secondary text-decoration-none">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="col-lg-3 col-md-6">
            <h5 className="fw-bold mb-3">Customer Support</h5>

            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/orders" className="text-secondary text-decoration-none">
                  My Orders
                </Link>
              </li>

              <li className="mb-2">
                <Link to="/products" className="text-secondary text-decoration-none">
                  Shopping Help
                </Link>
              </li>

              <li className="mb-2">
                <Link to="/contact" className="text-secondary text-decoration-none">
                  Contact Us
                </Link>
              </li>

              <li className="mb-2">
                <span className="text-secondary">
                  Easy Shopping Experience
                </span>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="col-lg-4 col-md-6">
            <h5 className="fw-bold mb-3">
              <FiHeadphones className="me-2" />
              Contact Us
            </h5>

            <p className="text-secondary mb-3">
              <FiPhone className="me-2" />
              <a
                href="tel:+919876543210"
                className="text-secondary text-decoration-none"
              >
                +91 98765 43210
              </a>
            </p>

            <p className="text-secondary mb-3">
              <FiMail className="me-2" />
              <a
                href="mailto:support@shopsphere.example"
                className="text-secondary text-decoration-none"
              >
                support@shopsphere.example
              </a>
            </p>

            <p className="text-secondary mb-3">
              <FiMapPin className="me-2" />
              Kerala, India
            </p>

            <p className="text-secondary mb-3">
              <FiClock className="me-2" />
              Monday - Saturday, 9 AM - 6 PM
            </p>

            <small className="text-warning">
              Demo contact details – replace before deployment.
            </small>
          </div>

        </div>

        <hr className="border-secondary my-4" />

        <div className="text-center text-secondary">
          <p className="mb-0">
            © {new Date().getFullYear()} ShopSphere.
            All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
