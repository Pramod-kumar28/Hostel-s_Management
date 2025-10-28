
import React from "react";
import { Link } from "react-router-dom";

function Sidebar({ theme }) {
  let logoPath;

  if (theme === "light") {
    logoPath = "/assets/images/losgo-dark.png";
  } else {
    logoPath = "/assets/images/losgo-light.png";
  }

  return (
    <>
      {/* Internal CSS for icons & hover styling */}
      <style>{`
        .brand {
          text-align: center;
        }
        .nav-link {
          display: flex;
          align-items: center;
          padding: 10px 15px;
          font-size: 15px;
          font-weight: 500;
          color: #333;
          border-radius: 8px;
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .nav-link:hover {
          background: rgba(76, 175, 239, 0.08);
          transform: translateX(4px);
          color: #111;
        }
        .menu-icon {
          font-size: 18px;
          width: 22px;
          text-align: center;
          color: #4cafef;
        }
        .nav-link span {
          flex: 1;
        }
        .text-danger {
          color: #f44336 !important;
        }
      `}</style>

      <div className="startbar d-print-none">
        {/* ===== Brand / Logo ===== */}
        <div className="brand">
          <Link to="/tenant/dashboard" className="logo">
            <span>
              <img
                src="/assets/images/losgo-sm.png"
                alt="logo-small"
                className="logo-sm"
              />
            </span>
            <span>
              <img src={logoPath} alt="logo-large" className="logo-lg" />
            </span>
          </Link>
        </div>

        {/* ===== Sidebar Menu ===== */}
        <div className="startbar-menu">
          <div className="startbar-collapse" id="sidebarMenu" data-simplebar>
            <ul className="navbar-nav mb-auto w-100">
              {/* Dashboard */}
              <li className="nav-item">
                <Link to="/tenant/dashboard" className="nav-link">
                  <i className="fas fa-tachometer-alt menu-icon" style={{ color: "#4cafef" }} />
                  <span>Dashboard</span>
                </Link>
              </li>

              {/* Payment */}
              <li className="nav-item">
                <Link to="/tenant/payment" className="nav-link">
                  <i className="fas fa-wallet menu-icon" style={{ color: "#4caf50" }} />
                  <span>Payment</span>
                </Link>
              </li>

              {/* Food Menu */}
              <li className="nav-item">
                <Link to="/tenant/food-menu" className="nav-link">
                  <i className="fas fa-utensils menu-icon" style={{ color: "#ffc107" }} />
                  <span>Food Menu</span>
                </Link>
              </li>

              {/* Profile */}
              <li className="nav-item">
                <Link to="/tenant/profile" className="nav-link">
                  <i className="fas fa-user-circle menu-icon" style={{ color: "#8bc34a" }} />
                  <span>Profile</span>
                </Link>
              </li>

              {/* Complaints */}
              <li className="nav-item">
                <Link to="/tenant/complaints" className="nav-link">
                  <i className="fas fa-envelope-open-text menu-icon" style={{ color: "#e91e63" }} />
                  <span>Complaints</span>
                </Link>
              </li>

              {/* Notifications */}
              <li className="nav-item">
                <Link to="/tenant/notifications" className="nav-link">
                  <i className="fas fa-bell menu-icon" style={{ color: "#00bcd4" }} />
                  <span>Notifications</span>
                </Link>
              </li>

              {/* Leave Application */}
              <li className="nav-item">
                <Link to="/tenant/leave-application" className="nav-link">
                  <i className="fas fa-calendar-alt menu-icon" style={{ color: "#9c27b0" }} />
                  <span>Leave Application</span>
                </Link>
              </li>

              {/* Settings */}
              <li className="nav-item">
                <Link to="/tenant/settings" className="nav-link">
                  <i className="fas fa-cog menu-icon" style={{ color: "#0ea5a4" }} />
                  <span>Settings</span>
                </Link>
              </li>

              {/* Logout */}
              <li className="nav-item">
                <Link to="/login" className="nav-link text-danger">
                  <i className="fas fa-sign-out-alt menu-icon" style={{ color: "#f44336" }} />
                  <span>Logout</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;