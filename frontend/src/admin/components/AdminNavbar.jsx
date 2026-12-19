
import { FiBell, FiUser, FiSearch, FiMenu } from "react-icons/fi";
import "./AdminNavbar.css";

function AdminNavbar({ onMenuClick }) {
  return (
    <nav className="admin-navbar navbar bg-white shadow-sm">
      <div className="admin-navbar-container">

        <button
          type="button"
          className="admin-menu-toggle"
          onClick={onMenuClick}
          aria-label="Toggle admin menu"
        >
          <FiMenu size={25} />
        </button>

        <form
          className="admin-navbar-search"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0">
              <FiSearch />
            </span>

            <input
              type="search"
              className="form-control bg-light border-start-0"
              placeholder="Search dashboard..."
            />
          </div>
        </form>

        <div className="admin-navbar-profile">
          <button
            type="button"
            className="btn btn-light"
            aria-label="Notifications"
          >
            <FiBell size={20} />
          </button>

          <div className="admin-navbar-user">
            <div className="admin-navbar-avatar">
              <FiUser />
            </div>

            <div>
              <strong className="d-block">Administrator</strong>
              <small className="text-muted">Admin</small>
            </div>
          </div>
        </div>

      </div>
    </nav>
  );
}

export default AdminNavbar;
