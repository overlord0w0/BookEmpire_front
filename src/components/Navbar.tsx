import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Heart, LogOut, Moon, Search, Shield, Sun, User as UserIcon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useTranslation } from "../i18n/LanguageContext";
import { logoutThunk } from "../redux/slices/authSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";

export const Navbar: React.FC = () => {
  const { lang, toggleLang, t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const favCount = user?.favoriteBooks?.length || 0;

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    navigate("/auth");
  };

  return (
    <header className="top-navbar">
      <div className="top-navbar-inner">
        <Link to="/" className="brand-logo">
          BookEmpire
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/chat"
            className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}
          >
            {t.nav.communication}
          </NavLink>
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}
          >
            {t.nav.home}
          </NavLink>
          <NavLink
            to="/catalog"
            className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}
          >
            {t.nav.booksNearYou}
          </NavLink>
          <NavLink
            to="/publish"
            className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}
          >
            {t.nav.publishBook}
          </NavLink>
          {isAuthenticated && user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <Shield size={15} />
              {t.nav.adminPanel}
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button
            className="nav-icon-btn"
            title={t.nav.searchTitle}
            onClick={() => navigate("/catalog")}
          >
            <Search size={22} />
          </button>

          <button
            className="nav-icon-btn"
            title={t.nav.favoritesTitle}
            onClick={() => navigate(isAuthenticated ? "/profile?tab=favorites" : "/auth")}
          >
            <Heart size={22} />
            {favCount > 0 && <span className="nav-badge">{favCount}</span>}
          </button>

          <button
            className="nav-icon-btn"
            title={isAuthenticated ? user?.name || t.nav.profileTitle : t.nav.signInTitle}
            onClick={() => navigate(isAuthenticated ? "/profile" : "/auth")}
          >
            <UserIcon size={23} />
          </button>

          {isAuthenticated && (
            <button
              className="nav-icon-btn"
              title={t.nav.logoutTitle}
              onClick={handleLogout}
            >
              <LogOut size={20} />
            </button>
          )}

          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={
              theme === "dark"
                ? lang === "UA"
                  ? "Світла тема"
                  : "Light mode"
                : lang === "UA"
                ? "Темна тема"
                : "Dark mode"
            }
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button className="lang-switcher-btn" onClick={toggleLang}>
            EN/UA ({lang})
          </button>
        </div>
      </div>
    </header>
  );
};
