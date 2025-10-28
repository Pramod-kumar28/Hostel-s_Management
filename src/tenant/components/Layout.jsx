import React, { useEffect, useState, useCallback } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";

function Layout() {
  const [sidebarSize, setSidebarSize] = useState("default");
  const [theme, setTheme] = useState("light");
  const location = useLocation();

  const isAuthRoute = /^\/(login|register|reset-password)(\/)?$/i.test(
    location.pathname
  );

  // 🌙 Theme toggle
  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-bs-theme", newTheme);
  };

  // 📱 Sidebar toggle
  const toggleSidebar = () => {
    const newSize = sidebarSize === "collapsed" ? "default" : "collapsed";
    setSidebarSize(newSize);
    document.body.setAttribute("data-sidebar-size", newSize);
  };

  // 🖼 Overlay close
  const closeSidebar = () => {
    setSidebarSize("collapsed");
    document.body.setAttribute("data-sidebar-size", "collapsed");
  };

  // 📐 Resize handler (stable ref)
  const changeSidebarSize = useCallback(() => {
    if (window.innerWidth >= 310 && window.innerWidth <= 1440) {
      setSidebarSize("collapsed");
      document.body.setAttribute("data-sidebar-size", "collapsed");
    } else {
      setSidebarSize("default");
      document.body.setAttribute("data-sidebar-size", "default");
    }
  }, []);

  useEffect(() => {
    // set initial theme attribute on mount
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, []); // run once

  useEffect(() => {
    window.addEventListener("resize", changeSidebarSize);
    changeSidebarSize(); // set initial based on current width
    return () => window.removeEventListener("resize", changeSidebarSize);
  }, [changeSidebarSize]);

  // 📌 Sticky navbar
  useEffect(() => {
    const navbar = document.getElementById("topbar-custom");
    const onScroll = () => {
      if (window.scrollY >= 50) navbar?.classList.add("nav-sticky");
      else navbar?.classList.remove("nav-sticky");
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ⛔ Stop dropdown close when clicking inside `.stop`
  useEffect(() => {
    const dropdownMenus = document.querySelectorAll(".dropdown-menu.stop");
    const handler = (e) => e.stopPropagation();
    dropdownMenus.forEach((menu) => menu.addEventListener("click", handler));
    return () => dropdownMenus.forEach((menu) => menu.removeEventListener("click", handler));
  }, []);

  // ✅ Highlight active sidebar item on every route change
  useEffect(() => {
    const links = document.querySelectorAll(".navbar-nav a");
    const pageUrl = window.location.href.split(/[?#]/)[0];

    // clear previous
    links.forEach((lnk) => lnk.classList.remove("active"));
    document.querySelectorAll(".collapse.show").forEach((c) => c.classList.remove("show"));

    links.forEach((link) => {
      if (link.href === pageUrl) {
        link.classList.add("active");
        let parentCollapse = link.closest(".collapse");
        while (parentCollapse) {
          parentCollapse.classList.add("show");
          const toggleAnchor = parentCollapse.parentElement?.querySelector(":scope > a");
          toggleAnchor?.classList.add("active");
          parentCollapse = parentCollapse.parentElement?.closest(".collapse");
        }
      }
    });
  }, [location]);

  // ---- Render: choose layout after hooks have run ----
  if (isAuthRoute) {
    // Auth pages: no sidebar/topbar
    return (
      <main className="main-content">
        <Outlet />
      </main>
    );
  }

  // App pages: with sidebar/topbar
  return (
    <div data-sidebar-size={sidebarSize}>
      <Topbar onToggleSidebar={toggleSidebar} onToggleTheme={toggleTheme} theme={theme} />
      <Sidebar theme={theme} />
      <div className="startbar-overlay" onClick={closeSidebar} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
