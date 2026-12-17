
import { FiBell, FiUser, FiSearch } from "react-icons/fi";

function AdminNavbar() {
  return (
    <nav className="navbar bg-white shadow-sm px-4 py-3">
      <div className="container-fluid">

        <form className="d-flex" onSubmit={(e) => e.preventDefault()}>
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

        <div className="d-flex align-items-center gap-4">
          <button className="btn btn-light position-relative">
            <FiBell size={20} />
          </button>

          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
              style={{ width: "38px", height: "38px" }}
            >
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
