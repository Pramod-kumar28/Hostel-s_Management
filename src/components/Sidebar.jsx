import React from "react";
import { Link } from "react-router-dom";

function Sidebar({ theme }) {
  let logoPath = theme === "light" 
    ? "/assets/images/logso-dark.png" 
    : "/assets/images/logos-light.png";

  return (
    <div className="startbar d-print-none">
      {/* ===== Brand / Logo ===== */}
      <div className="brand">
        <Link to="/admin/dashboard" className="logo">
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
        <div
          className="startbar-collapse"
          id="sidebarMenu"
          data-simplebar
        >
          <ul className="navbar-nav mb-auto w-100">
            {/* Dashboard */}
            <li className="nav-item">
              <Link to="/admin/dashboard" className="nav-link">
                <i className="iconoir-report-columns menu-icon"></i>
                <span>Dashboard</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link to="/admin/payment" className="nav-link">
                <i className="iconoir-hand-cash menu-icon"></i>
                <span>Payment</span>
              </Link>
            </li>

            {/* Persons (collapsible) */}
            <li className="nav-item">
              <a
                className="nav-link"
                href="#sidebarPersons"
                data-bs-toggle="collapse"
                aria-expanded="false"
                aria-controls="sidebarPersons"
              >
                <i className="iconoir-community menu-icon"></i>
                <span>Persons</span>
              </a>
              <div className="collapse" id="sidebarPersons" data-bs-parent="#sidebarMenu">
                <ul className="nav flex-column ms-2 ps-3">
                  <li>
                    <Link to="/admin/persons/tenant" className="nav-link">
                      Tenant
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/persons/addtenant" className="nav-link">
                      Add Tenant
                    </Link>
                  </li>
                </ul>
              </div>
            </li>

            {/* Property */}
            <li className="nav-item">
              <a
                className="nav-link"
                href="#sidebarProperty"
                data-bs-toggle="collapse"
                aria-expanded="false"
                aria-controls="sidebarProperty"
              >
                <i className="las la-city menu-icon"></i>
                <span>Hostel</span>
              </a>
              <div className="collapse" id="sidebarProperty" data-bs-parent="#sidebarMenu">
                <ul className="nav flex-column ms-2 ps-3">
                  <li>
                    <Link to="/admin/property/rooms" className="nav-link">
                      Hostel Rooms
                    </Link>
                  </li>
                </ul>
              </div>
            </li>

            {/* Transactions */}
            <li className="nav-item">
              <a
                className="nav-link"
                href="#sidebarTransactions"
                data-bs-toggle="collapse"
                aria-expanded="false"
                aria-controls="sidebarTransactions"
              >
                <i className="iconoir-task-list menu-icon"></i>
                <span>Transactions</span>
              </a>
              <div className="collapse" id="sidebarTransactions" data-bs-parent="#sidebarMenu">
                <ul className="nav flex-column ms-2 ps-3">
                  <li>
                    <Link to="/admin/onlinetransaction" className="nav-link">
                      Online
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/offlinetransaction" className="nav-link">
                      Offline
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin/dues" className="nav-link">
                      Dues
                    </Link>
                  </li>
                </ul>
              </div>
            </li>

            {/* Complaints */}
            <li className="nav-item">
              <Link to="/admin/complaints" className="nav-link">
                <i className="iconoir-send-mail menu-icon"></i>
                <span>Complaints</span>
              </Link>
            </li>

            {/* Food Menu */}
            <li className="nav-item">
              <Link to="/admin/foodmenu" className="nav-link">
                <i className="las la-utensils menu-icon"></i>
                <span>Foodmenu</span>
              </Link>
            </li>

            {/* Notifications */}
            <li className="nav-item">
              <Link to="/admin/notifications" className="nav-link">
                <i className="iconoir-bell-notification menu-icon"></i>
                <span>Notifications</span>
              </Link>
            </li>

            {/* Subscription */}
            <li className="nav-item">
              <Link to="/admin/subscription" className="nav-link">
                <i className="iconoir-credit-card menu-icon"></i>
                <span>Subscription</span>
              </Link>
            </li>

            {/* Reports */}
            <li className="nav-item">
              <Link to="/admin/reports" className="nav-link">
                <i className="iconoir-reports menu-icon"></i>
                <span>Reports</span>
              </Link>
            </li>

            {/* Chat */}
            <li className="nav-item">
              <Link to="/admin/chat" className="nav-link">
                <i className="las la-comments menu-icon"></i>
                <span>Chat</span>
              </Link>
            </li>

            {/* Profile / Settings */}
            <li className="nav-item">
              <Link to="/admin/profile" className="nav-link">
                <i className="iconoir-settings menu-icon"></i>
                <span>Settings</span>
              </Link>
            </li>

            {/* Logout */}
            <li className="nav-item">
              <Link to="/logout" className="nav-link text-danger">
                <i className="las la-sign-out-alt menu-icon text-danger"></i>
                <span>Logout</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
