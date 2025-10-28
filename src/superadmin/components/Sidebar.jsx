

import React from "react";
import { Link } from "react-router-dom";

function Sidebar({ theme }) {
  let logoPath;

  // Logo switching with if...else
  if (theme === "light") {
    logoPath = "/assets/images/logso-dark.png";
  } else {
    logoPath = "/assets/images/logos-light.png";
  }

  return (
    <>
      {/* Internal CSS for hover & transitions */}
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
          font-size: 20px;
          margin-right: 12px;
          width: 22px;
          text-align: center;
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
          <Link to="/superadmin/dashboard" className="logo">
            <span>
              <img
                src="/assets/images/logo-ssm.png"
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
                <Link to="/superadmin/dashboard" className="nav-link">
                  <i className="fas fa-tachometer-alt menu-icon" style={{ color: "#4cafef" }}></i>
                  <span>Dashboard</span>
                </Link>
              </li>

              {/* Payment */}
              <li className="nav-item">
                <Link to="/superadmin/payment" className="nav-link">
                  <i className="fas fa-wallet menu-icon" style={{ color: "#4caf50" }}></i>
                  <span>Payment</span>
                </Link>
              </li>

              {/* Hostel */}
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="#sidebarHostel"
                  data-bs-toggle="collapse"
                  aria-expanded="false"
                  aria-controls="sidebarHostel"
                >
                  <i className="fas fa-building menu-icon" style={{ color: "#9c27b0" }}></i>
                  <span>Hostel</span>
                </Link>
                <div className="collapse" id="sidebarHostel" data-bs-parent="#sidebarMenu">
                  <ul className="nav flex-column ms-2 ps-3">
                      <li>
                      <Link to="/superadmin/addhostel" className="nav-link">
                        AddHostel
                      </Link>
                    </li>
                    <li>
                      <Link to="/superadmin/hostel-list" className="nav-link">
                        Hostel List
                      </Link>
                    </li>
                   
                  </ul>
                </div>
              </li>

              {/* Transactions */}
              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="#sidebarTransactions"
                  data-bs-toggle="collapse"
                  aria-expanded="false"
                  aria-controls="sidebarTransactions"
                >
                  <i className="fas fa-list-alt menu-icon" style={{ color: "#2196f3" }}></i>
                  <span>Transactions</span>
                </Link>
                <div className="collapse" id="sidebarTransactions" data-bs-parent="#sidebarMenu">
                  <ul className="nav flex-column ms-2 ps-3">
                    <li>
                      <Link to="/superadmin/paid" className="nav-link">
                        Paid
                      </Link>
                    </li>
                    <li>
                      <Link to="/superadmin/dues" className="nav-link">
                        Dues
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* Subscription */}
              <li className="nav-item">
                <Link to="/superadmin/subscription" className="nav-link">
                  <i className="fas fa-credit-card menu-icon" style={{ color: "#795548" }}></i>
                  <span>Subscription</span>
                </Link>
              </li>

              {/* Notifications */}
              <li className="nav-item">
                <Link to="/superadmin/notifications" className="nav-link">
                  <i className="fas fa-bell menu-icon" style={{ color: "#00bcd4" }}></i>
                  <span>Notifications</span>
                </Link>
              </li>

              {/* Complaints */}
              <li className="nav-item">
                <Link to="/superadmin/complaints" className="nav-link">
                  <i className="fas fa-envelope-open-text menu-icon" style={{ color: "#e91e63" }}></i>
                  <span>Complaints</span>
                </Link>
              </li>

              {/* Reports */}
              <li className="nav-item">
                <Link to="/superadmin/reports" className="nav-link">
                  <i className="fas fa-chart-bar menu-icon" style={{ color: "#3f51b5" }}></i>
                  <span>Reports</span>
                </Link>
              </li>

              {/* Chat */}
              <li className="nav-item">
                <Link to="/superadmin/chat" className="nav-link">
                  <i className="fas fa-comments menu-icon" style={{ color: "#009688" }}></i>
                  <span>Chat</span>
                </Link>
              </li>

              {/* Settings */}
              <li className="nav-item">
                <Link to="/superadmin/settings" className="nav-link">
                  <i className="fas fa-cog menu-icon" style={{ color: "#0ea5a4" }}></i>
                  <span>Settings</span>
                </Link>
              </li>

              {/* Logout */}
              <li className="nav-item">
                <Link to="/login" className="nav-link text-danger">
                  <i className="fas fa-sign-out-alt menu-icon" style={{ color: "#f44336" }}></i>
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