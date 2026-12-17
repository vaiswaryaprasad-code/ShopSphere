
import { Link } from "react-router-dom";
import { FiAlertCircle, FiHome, FiShoppingBag } from "react-icons/fi";

function NotFound() {
  return (
    <div className="container d-flex justify-content-center align-items-center text-center py-5"
      style={{ minHeight: "65vh" }}>

      <div>
        <FiAlertCircle
          size={75}
          className="text-primary mb-3"
        />

        <h1 className="display-1 fw-bold text-primary">
          404
        </h1>

        <h2 className="fw-bold mb-3">
          Page Not Found!
        </h2>

        <p className="text-muted mb-4">
          Sorry, the page you are looking for doesn't exist
          or may have been moved.
        </p>

        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Link to="/" className="btn btn-primary px-4">
            <FiHome className="me-2" />
            Back to Home
          </Link>

          <Link to="/products" className="btn btn-outline-dark px-4">
            <FiShoppingBag className="me-2" />
            Browse Products
          </Link>
        </div>
      </div>

    </div>
  );
}

export default NotFound;
