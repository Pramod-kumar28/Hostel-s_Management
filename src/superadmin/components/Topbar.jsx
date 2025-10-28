import React from "react";
import { Link } from "react-router-dom";

function Topbar({ onToggleSidebar, onToggleTheme, theme }) {
  return (
    <div className="topbar d-print-none">
      <div className="container-fluid">
        <nav
          className="topbar-custom d-flex justify-content-between"
          id="topbar-custom"
        >
          {/* 🔹 Left Section */}
          <ul className="topbar-item list-unstyled d-inline-flex align-items-center mb-0">
            {/* 📱 Sidebar Toggle */}
            <li>
              <button
                className="nav-link mobile-menu-btn nav-icon"
                onClick={onToggleSidebar}
              >
                <i className="iconoir-menu"></i>
              </button>
            </li>

            {/* 🔍 Search */}
            <li className="hide-phone app-search">
              <form role="search">
                <input
                  type="search"
                  className="form-control top-search mb-0"
                  placeholder="Search here..."
                />
              </form>
            </li>
          </ul>

          {/* 🔹 Right Section */}
          <ul className="topbar-item list-unstyled d-inline-flex align-items-center mb-0">
           

            {/* 🌓 Theme Toggle */}
            <li>
              <button className="nav-link nav-icon" onClick={onToggleTheme}>
                {theme === "light" ? (
                  <i className="iconoir-sun-light"></i>
                ) : (
                  <i className="iconoir-half-moon"></i>
                )}
              </button>
            </li>

            {/* 🔔 Notifications */}
            <li className="dropdown topbar-item">
              <Link
                className="nav-link dropdown-toggle arrow-none nav-icon"
                data-bs-toggle="dropdown"
                to="#"
                role="button"
                aria-haspopup="false"
                aria-expanded="false"
                data-bs-offset="0,19"
              >
                <i className="iconoir-bell"></i>
                <span className="alert-badge"></span>
              </Link>
              <div className="dropdown-menu stop dropdown-menu-end dropdown-lg py-0">
                {/* 🔔 Centered Title */}
                <h5 className="dropdown-item-text m-0 py-3 text-center fw-semibold">
                  Notifications
                </h5>

                {/* Notifications list */}
                <div
                  className="ms-0"
                  style={{ maxHeight: "230px" }}
                  data-simplebar
                >
                  <div className="tab-content">
                    <div className="tab-pane fade show active">
                      {/* Example Notification */}
                      <Link to="/superadmin/notifications" className="dropdown-item py-3">
                        <small className="float-end text-muted ps-2">
                          2 min ago
                        </small>
                        <div className="d-flex align-items-center">
                          <div className="flex-shrink-0 bg-primary-subtle text-primary thumb-md rounded-circle">
                            <i className="iconoir-wolf fs-4"></i>
                          </div>
                          <div className="flex-grow-1 ms-2 text-truncate">
                            <h6 className="my-0 fw-normal text-dark fs-13">
                              Your order is placed
                            </h6>
                            <small className="text-muted mb-0">
                              Dummy text of the printing and industry.
                            </small>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <Link
                  to="/superadmin/notifications"
                  className="dropdown-item text-center text-dark fs-13 py-2"
                >
                  View All <i className="fi-arrow-right"></i>
                </Link>
              </div>
            </li>

            {/* 👤 Profile */}
            <li className="dropdown topbar-item">
              <Link
                className="nav-link dropdown-toggle arrow-none nav-icon"
                data-bs-toggle="dropdown"
                to="#"
                role="button"
                aria-haspopup="false"
                aria-expanded="false"
                data-bs-offset="0,19"
              >
                <img
                  src="assets/images/users/image.png"
                  alt=""
                  className="thumb-md rounded-circle"
                />
              </Link>
              <div className="dropdown-menu dropdown-menu-end py-0">
                <div className="d-flex align-items-center dropdown-item py-2 bg-secondary-subtle">
                  <div className="flex-shrink-0">
                    <img
                      src="assets/images/users/image.png"
                      alt=""
                      className="thumb-md rounded-circle"
                    />
                  </div>
                  <div className="flex-grow-1 ms-2 text-truncate align-self-center">
                    <h6 className="my-0 fw-medium text-dark fs-13">Ravi Teja</h6>
                  </div>
                </div>
                <div className="dropdown-divider mt-0"></div>
                <small className="text-muted px-2 pb-1 d-block">Account</small>
                <Link className="dropdown-item" to="/superadmin/profile">
                  <i className="las la-user fs-18 me-1 align-text-bottom"></i>{" "}
                  Profile
                </Link>
                <Link className="dropdown-item" to="/superadmin/payment">
                  <i className="las la-wallet fs-18 me-1 align-text-bottom"></i>{" "}
                  Earning
                </Link>
                <small className="text-muted px-2 py-1 d-block">Settings</small>
                <Link className="dropdown-item" to="/superadmin/settings">
                  <i className="las la-cog fs-18 me-1 align-text-bottom"></i>{" "}
                  Account Settings
                </Link>

                <div className="dropdown-divider mb-0"></div>
                <Link className="dropdown-item text-danger" to="/login">
                  <i className="las la-power-off fs-18 me-1 align-text-bottom"></i>{" "}
                  Logout
                </Link>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}

export default Topbar;
