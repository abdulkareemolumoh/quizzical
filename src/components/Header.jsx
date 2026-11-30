import React from "react";
import { NavLink } from "react-router-dom";
import nobglg from "../assets/nobglg.png";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import { message } from "antd";

export default function Header() {
  const { darkMode, toggleTheme } = useTheme();
  const { loggedIn, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Could not sign out:", error);
      message.error("We couldn’t sign you out. Please try again.");
    }
  }

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" end className="brand-link" aria-label="Quizzical home">
          <img src={nobglg} alt="" />
          <span>Quizzical</span>
        </NavLink>
        <div className="nav-actions">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link nav-home${isActive ? " nav-link--active" : ""}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/quiz"
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link--active" : ""}`
            }
          >
            Quizzes
          </NavLink>
          {loggedIn ? (
            <>
              <NavLink
                to="/profilePage"
                className={({ isActive }) =>
                  `nav-link${isActive ? " nav-link--active" : ""}`
                }
              >
                Profile
              </NavLink>
              <button
                type="button"
                className="nav-link nav-logout"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `nav-link${isActive ? " nav-link--active" : ""}`
              }
            >
              Sign in
            </NavLink>
          )}
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
            aria-pressed={darkMode}
          >
            <FontAwesomeIcon icon={darkMode ? faSun : faMoon} aria-hidden="true" />
            <span className="theme-toggle-label">
              {darkMode ? "Light" : "Dark"}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
