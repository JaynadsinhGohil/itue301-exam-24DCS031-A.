import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span className="brand-stripe" />
      <span className="brand-stripe" />
      <span className="brand-stripe short" />
    </span>
  );
}

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <Link to={token ? "/my-parcels" : "/"} className="brand-link">
            <BrandMark />
            <span className="brand-name">SwiftParcel</span>
          </Link>

          {token && (
            <nav className="nav-links" aria-label="Main navigation">
              <Link
                to="/book"
                className={location.pathname === "/book" ? "nav-link active" : "nav-link"}
              >
                Book parcel
              </Link>
              <Link
                to="/my-parcels"
                className={location.pathname === "/my-parcels" ? "nav-link active" : "nav-link"}
              >
                My parcels
              </Link>
              {role === "agent" && (
                <Link
                  to="/agent"
                  className={location.pathname === "/agent" ? "nav-link active" : "nav-link"}
                >
                  Agent panel
                </Link>
              )}
            </nav>
          )}
        </div>

        {token && (
          <div className="navbar-right">
            <span className="user-name">{customer?.name || customer?.email || "Customer"}</span>
            <button type="button" className="logout-btn" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
