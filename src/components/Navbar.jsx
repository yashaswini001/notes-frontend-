import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="nav">
      <div className="nav__inner">
        <NavLink to="/" className="brand">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">Notes</span>
        </NavLink>

        <nav className="nav__links">
          <NavLink to="/" end className="nav__link">
            Workspaces
          </NavLink>
          <NavLink to="/notes" className="nav__link">
            All notes
          </NavLink>
          <NavLink to="/search" className="nav__link">
            Search
          </NavLink>
        </nav>

        <div className="nav__user">
          <span className="nav__who">
            {user?.username}
            <span className={`role-badge role-badge--${isAdmin ? "admin" : "collab"}`}>
              {user?.role}
            </span>
          </span>
          <button className="btn btn--ghost btn--sm" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
