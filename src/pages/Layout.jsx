import React from "react";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { Outlet, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function Layout() {
  const { darkMode } = useTheme();
  const { pathname } = useLocation();

  return (
    <div className={`app-shell${darkMode ? " app-shell--dark" : ""}`}>
      <Header />
      <main
        className={`app-main${pathname === "/" ? " app-main--wide" : ""}`}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
