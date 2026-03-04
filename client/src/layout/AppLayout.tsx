import { Link, Outlet, useLocation } from "react-router-dom";

export function AppLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/" className="brand">
            Forms Lite
          </Link>
          <nav className="topbar__nav">
            {!isHome ? (
              <Link to="/" className="topbar__link">
                Home
              </Link>
            ) : null}
            <Link to="/forms/new" className="topbar__link topbar__link--cta">
              Create New Form
            </Link>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
