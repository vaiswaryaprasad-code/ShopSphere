
import { Link, useNavigate } from "react-router-dom";
import {
  FiShoppingCart,
  FiUser,
  FiSearch
} from "react-icons/fi";

function Navbar() {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const search = e.target.elements.search.value;
    navigate(`/products?search=${encodeURIComponent(search)}`);
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary py-3">
        <div className="container">

          <Link className="navbar-brand fw-bold fs-3" to="/">
            ShopSphere
          </Link>

          <form
            className="d-flex mx-lg-4 flex-grow-1"
            onSubmit={handleSearch}
          >
            <input
              className="form-control"
              type="search"
              name="search"
              placeholder="Search for products..."
            />

            <button className="btn btn-light ms-2" type="submit">
              <FiSearch />
            </button>
          </form>

          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">

            <Link to="/login" className="btn btn-light">
              <FiUser /> Login
            </Link>
             <button className="btn btn-danger">
             TEST BUTTON
             </button>
            <Link to="/register" className="btn btn-warning">
              Register
            </Link>

            <Link to="/cart" className="btn btn-warning">
              <FiShoppingCart /> Cart
            </Link>

          </div>
        </div>
      </nav>

      <div className="bg-white shadow-sm">
        <div className="container d-flex gap-4 py-3 overflow-auto">

          <Link className="text-decoration-none text-dark fw-semibold" to="/">
            Home
          </Link>

          <Link className="text-decoration-none text-dark fw-semibold" to="/products">
            All Products
          </Link>

          <Link className="text-decoration-none text-dark fw-semibold" to="/orders">
            My Orders
          </Link>

        </div>
      </div>
    </>
  );
}

export default Navbar;
