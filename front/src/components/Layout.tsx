import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
}

type Theme = "dark" | "light";

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "dark";
    }

    const stored = window.localStorage.getItem("rot-theme");
    if (stored === "dark" || stored === "light") {
      return stored;
    }

    return "dark";
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("rot-theme", theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  const handleToggleSidebar = () => {
    setIsSidebarOpen((current) => !current);
  };

  return (
    <div
      className={`app-shell app-shell--${theme}${isSidebarOpen ? "" : " app-shell--sidebar-collapsed"
        }`}
    >
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-logo">Reviews on Tap</span>

          <button
            type="button"
            className="app-header-theme-toggle"
            onClick={handleToggleTheme}
            aria-label="Toggle color mode"
          >
            <span className="app-header-theme-toggle-icon" aria-hidden="true">
              {theme === "dark" ? "☀️" : "🌙"}
            </span>
            <span className="app-header-theme-toggle-text">
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </span>
          </button>
        </div>
      </header>

      <div className="app-body">
        <aside
          className={
            isSidebarOpen ? "app-sidebar" : "app-sidebar app-sidebar--collapsed"
          }
        >
          <div className="app-sidebar-header">
            <button
              type="button"
              className="app-sidebar-toggle"
              onClick={handleToggleSidebar}
              aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <span className="app-sidebar-toggle-icon" aria-hidden="true">
                ☰
              </span>
            </button>
          </div>

          <nav className="app-sidebar-nav">
            <Link
              to="/"
              className={
                location.pathname === "/"
                  ? "app-sidebar-link app-sidebar-link--active"
                  : "app-sidebar-link"
              }
              aria-label="Dashboard"
            >
              <span className="app-sidebar-link-icon" aria-hidden="true">
                🏠
              </span>
              {isSidebarOpen && (
                <span className="app-sidebar-link-label">Dashboard</span>
              )}
            </Link>
          </nav>

        </aside>

        <main className="app-main">
          <div className="page-wrapper">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
