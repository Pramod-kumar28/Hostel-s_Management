// import React from "react";
// import { Link } from "react-router-dom";

// function Sidebar({ theme }) {
//   const logoPath =
//     theme === "light"
//       ? "/assets/images/logo-dadrk.png"
//       : "/assets/images/logo-ligdht.png";

//   return (
//     <div className="startbar d-print-none">
//       {/* ===== Brand / Logo ===== */}
//       <div className="brand">
//         <Link to="/admin/dashboard" className="logo">
//           <span>
//             <img
//               src="/assets/images/logo-ssm.png"
//               alt="logo-small"
//               className="logo-sm"
//             />
//           </span>
//           <span>
//             <img src={logoPath} alt="logo-large" className="logo-lg" />
//           </span>
//         </Link>
//       </div>

//       {/* ===== Sidebar Menu ===== */}
//       <div className="startbar-menu">
//         <div className="startbar-collapse" id="sidebarMenu" data-simplebar>
//           <ul className="navbar-nav mb-auto w-100">
//             {/* Dashboard */}
//             <li className="nav-item">
//               <Link to="/admin/dashboard" className="nav-link">
//                 <i className="iconoir-report-columns menu-icon"></i>
//                 <span>Dashboard</span>
//               </Link>
//             </li>

//             {/* Payment */}
//             <li className="nav-item">
//               <Link to="/admin/payment" className="nav-link">
//                 <i className="iconoir-hand-cash menu-icon"></i>
//                 <span>Payment</span>
//               </Link>
//             </li>

//             {/* Persons Dropdown */}
//             <li className="nav-item">
//               <a
//                 className="nav-link"
//                 href="#sidebarPersons"
//                 data-bs-toggle="collapse"
//                 aria-expanded="false"
//                 aria-controls="sidebarPersons"
//               >
//                 <i className="iconoir-community menu-icon"></i>
//                 <span>Persons</span>
//               </a>
//               <div
//                 className="collapse"
//                 id="sidebarPersons"
//                 data-bs-parent="#sidebarMenu"
//               >
//                 <ul className="nav flex-column ms-2 ps-3">
//                   <li>
//                     <Link to="/admin/persons/tenant" className="nav-link">
//                       Tenant
//                     </Link>
//                   </li>
//                   <li>
//                     <Link to="/admin/persons/addtenant" className="nav-link">
//                       Add Tenant
//                     </Link>
//                   </li>
//                 </ul>
//               </div>
//             </li>

//             {/* Hostel Dropdown */}
//             <li className="nav-item">
//               <a
//                 className="nav-link"
//                 href="#sidebarProperty"
//                 data-bs-toggle="collapse"
//                 aria-expanded="false"
//                 aria-controls="sidebarProperty"
//               >
//                 <i className="las la-city menu-icon"></i>
//                 <span>Hostel</span>
//               </a>
//               <div
//                 className="collapse"
//                 id="sidebarProperty"
//                 data-bs-parent="#sidebarMenu"
//               >
//                 <ul className="nav flex-column ms-2 ps-3">
//                   <li>
//                     <Link to="/admin/property/rooms" className="nav-link">
//                       Hostels
//                     </Link>
//                   </li>
//                   <li>
//                     <Link to="/admin/temporarystay" className="nav-link">
//                       Temporary Stay
//                     </Link>
//                   </li>
//                 </ul>
//               </div>
//             </li>

//             {/* Transactions */}
//             <li className="nav-item">
//               <a
//                 className="nav-link"
//                 href="#sidebarTransactions"
//                 data-bs-toggle="collapse"
//                 aria-expanded="false"
//                 aria-controls="sidebarTransactions"
//               >
//                 <i className="iconoir-task-list menu-icon"></i>
//                 <span>Transactions</span>
//               </a>
//               <div
//                 className="collapse"
//                 id="sidebarTransactions"
//                 data-bs-parent="#sidebarMenu"
//               >
//                 <ul className="nav flex-column ms-2 ps-3">
//                   <li>
//                     <Link to="/admin/onlinetransaction" className="nav-link">
//                       Online
//                     </Link>
//                   </li>
//                   <li>
//                     <Link to="/admin/offlinetransaction" className="nav-link">
//                       Offline
//                     </Link>
//                   </li>
//                   <li>
//                     <Link to="/admin/dues" className="nav-link">
//                       Dues
//                     </Link>
//                   </li>
//                 </ul>
//               </div>
//             </li>

//             {/* Direct Links */}
//             <li className="nav-item">
//               <Link to="/admin/complaints" className="nav-link">
//                 <i className="iconoir-send-mail menu-icon"></i>
//                 <span>Complaints</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/admin/foodmenu" className="nav-link">
//                 <i className="las la-utensils menu-icon"></i>
//                 <span>Foodmenu</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/admin/notifications" className="nav-link">
//                 <i className="iconoir-bell-notification menu-icon"></i>
//                 <span>Notifications</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/admin/subscription" className="nav-link">
//                 <i className="iconoir-credit-card menu-icon"></i>
//                 <span>Subscription</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/admin/reports" className="nav-link">
//                 <i className="iconoir-reports menu-icon"></i>
//                 <span>Reports</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/admin/chat" className="nav-link">
//                 <i className="las la-comments menu-icon"></i>
//                 <span>Chat</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/admin/settings" className="nav-link">
//                 <i className="iconoir-settings menu-icon"></i>
//                 <span>Settings</span>
//               </Link>
//             </li>
//             <li className="nav-item">
//               <Link to="/login" className="nav-link text-danger">
//                 <i className="las la-sign-out-alt menu-icon text-danger"></i>
//                 <span>Logout</span>
//               </Link>
//             </li>
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Sidebar;













// import React from "react";
// import { Link } from "react-router-dom";

// function Sidebar({ theme }) {
//   const logoPath =
//     theme === "light"
//       ? "/assets/images/logo-dadrk.png"
//       : "/assets/images/logo-ligdht.png";

//   return (
//     <>
//       {/* Internal CSS for hover effects */}
//       <style>{`
//         .nav-link .menu-icon {
//           transition: transform 0.2s ease, opacity 0.2s ease;
//           opacity: 0.9;
//           font-size: 18px;
//           margin-right: 8px;
//         }
//         .nav-link:hover .menu-icon {
//           transform: scale(1.2);
//           opacity: 1;
//         }
//       `}</style>

//       <div className="startbar d-print-none">
//         {/* ===== Brand / Logo ===== */}
//         <div className="brand">
//           <Link to="/admin/dashboard" className="logo">
//             <span>
//               <img
//                 src="/assets/images/logo-ssm.png"
//                 alt="logo-small"
//                 className="logo-sm"
//               />
//             </span>
//             <span>
//               <img src={logoPath} alt="logo-large" className="logo-lg" />
//             </span>
//           </Link>
//         </div>

//         {/* ===== Sidebar Menu ===== */}
//         <div className="startbar-menu">
//           <div className="startbar-collapse" id="sidebarMenu" data-simplebar>
//             <ul className="navbar-nav mb-auto w-100">
//               {/* Dashboard */}
//               <li className="nav-item">
//                 <Link to="/admin/dashboard" className="nav-link">
//                   <i
//                     className="iconoir-report-columns menu-icon"
//                     style={{ color: "#4cafef" }}
//                   ></i>
//                   <span>Dashboard</span>
//                 </Link>
//               </li>

//               {/* Payment */}
//               <li className="nav-item">
//                 <Link to="/admin/payment" className="nav-link">
//                   <i
//                     className="iconoir-hand-cash menu-icon"
//                     style={{ color: "#4caf50" }}
//                   ></i>
//                   <span>Payment</span>
//                 </Link>
//               </li>

//               {/* Persons Dropdown */}
//               <li className="nav-item">
//                 <a
//                   className="nav-link"
//                   href="#sidebarPersons"
//                   data-bs-toggle="collapse"
//                   aria-expanded="false"
//                   aria-controls="sidebarPersons"
//                 >
//                   <i
//                     className="iconoir-community menu-icon"
//                     style={{ color: "#ff9800" }}
//                   ></i>
//                   <span>Persons</span>
//                 </a>
//                 <div
//                   className="collapse"
//                   id="sidebarPersons"
//                   data-bs-parent="#sidebarMenu"
//                 >
//                   <ul className="nav flex-column ms-2 ps-3">
//                     <li>
//                       <Link to="/admin/persons/tenant" className="nav-link">
//                         Tenant
//                       </Link>
//                     </li>
//                     <li>
//                       <Link to="/admin/persons/addtenant" className="nav-link">
//                         Add Tenant
//                       </Link>
//                     </li>
//                   </ul>
//                 </div>
//               </li>

//               {/* Hostel Dropdown */}
//               <li className="nav-item">
//                 <a
//                   className="nav-link"
//                   href="#sidebarProperty"
//                   data-bs-toggle="collapse"
//                   aria-expanded="false"
//                   aria-controls="sidebarProperty"
//                 >
//                   <i
//                     className="las la-city menu-icon"
//                     style={{ color: "#9c27b0" }}
//                   ></i>
//                   <span>Hostel</span>
//                 </a>
//                 <div
//                   className="collapse"
//                   id="sidebarProperty"
//                   data-bs-parent="#sidebarMenu"
//                 >
//                   <ul className="nav flex-column ms-2 ps-3">
//                     <li>
//                       <Link to="/admin/property/rooms" className="nav-link">
//                         Hostels
//                       </Link>
//                     </li>
//                     <li>
//                       <Link to="/admin/temporarystay" className="nav-link">
//                         Temporary Stay
//                       </Link>
//                     </li>
//                   </ul>
//                 </div>
//               </li>

//               {/* Transactions */}
//               <li className="nav-item">
//                 <a
//                   className="nav-link"
//                   href="#sidebarTransactions"
//                   data-bs-toggle="collapse"
//                   aria-expanded="false"
//                   aria-controls="sidebarTransactions"
//                 >
//                   <i
//                     className="iconoir-task-list menu-icon"
//                     style={{ color: "#2196f3" }}
//                   ></i>
//                   <span>Transactions</span>
//                 </a>
//                 <div
//                   className="collapse"
//                   id="sidebarTransactions"
//                   data-bs-parent="#sidebarMenu"
//                 >
//                   <ul className="nav flex-column ms-2 ps-3">
//                     <li>
//                       <Link to="/admin/onlinetransaction" className="nav-link">
//                         Online
//                       </Link>
//                     </li>
//                     <li>
//                       <Link to="/admin/offlinetransaction" className="nav-link">
//                         Offline
//                       </Link>
//                     </li>
//                     <li>
//                       <Link to="/admin/dues" className="nav-link">
//                         Dues
//                       </Link>
//                     </li>
//                   </ul>
//                 </div>
//               </li>

//               {/* Direct Links */}
//               <li className="nav-item">
//                 <Link to="/admin/complaints" className="nav-link">
//                   <i
//                     className="iconoir-send-mail menu-icon"
//                     style={{ color: "#e91e63" }}
//                   ></i>
//                   <span>Complaints</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/admin/foodmenu" className="nav-link">
//                   <i
//                     className="las la-utensils menu-icon"
//                     style={{ color: "#ffc107" }}
//                   ></i>
//                   <span>Foodmenu</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/admin/notifications" className="nav-link">
//                   <i
//                     className="iconoir-bell-notification menu-icon"
//                     style={{ color: "#00bcd4" }}
//                   ></i>
//                   <span>Notifications</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/admin/subscription" className="nav-link">
//                   <i
//                     className="iconoir-credit-card menu-icon"
//                     style={{ color: "#795548" }}
//                   ></i>
//                   <span>Subscription</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/admin/reports" className="nav-link">
//                   <i
//                     className="iconoir-reports menu-icon"
//                     style={{ color: "#3f51b5" }}
//                   ></i>
//                   <span>Reports</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/admin/chat" className="nav-link">
//                   <i
//                     className="las la-comments menu-icon"
//                     style={{ color: "#009688" }}
//                   ></i>
//                   <span>Chat</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/admin/settings" className="nav-link">
//                   <i
//                     className="iconoir-settings menu-icon"
//                     style={{ color: "#607d8b" }}
//                   ></i>
//                   <span>Settings</span>
//                 </Link>
//               </li>
//               <li className="nav-item">
//                 <Link to="/login" className="nav-link text-danger">
//                   <i
//                     className="las la-sign-out-alt menu-icon"
//                     style={{ color: "#f44336" }}
//                   ></i>
//                   <span>Logout</span>
//                 </Link>
//               </li>
//             </ul>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// export default Sidebar;














import React from "react";
import { Link } from "react-router-dom";

function Sidebar({ theme }) {
  const logoPath =
    theme === "light"
      ? "/assets/images/logo-dadrk.png"
      : "/assets/images/logo-ligdht.png";

  return (
    <>
      {/* Internal CSS for filled icons & hover transitions */}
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
          transition: background 0.2s ease, transform 0.2s ease, color 0.2s ease;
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
        .nav-link span { flex: 1; }
        .text-danger { color: #f44336 !important; }

        /* Optional active state if you add 'active' to a Link */
        .nav-link.active {
          background: rgba(76, 175, 239, 0.14);
        }

        /* Simple dark theme support (uses prop 'theme') */
        ${theme === "dark" ? `
          .startbar { background: #0f172a; border-right-color: #1f2940; }
          .nav-link { color: #e2e8f0; }
          .nav-link:hover { background: rgba(148, 163, 184, 0.12); color: #fff; }
        ` : ""}
      `}</style>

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
          <div className="startbar-collapse" id="sidebarMenu" data-simplebar>
            <ul className="navbar-nav mb-auto w-100">
              {/* Dashboard */}
              <li className="nav-item">
                <Link to="/admin/dashboard" className="nav-link">
                  <i className="fas fa-tachometer-alt menu-icon" style={{ color: "#4cafef" }}></i>
                  <span>Dashboard</span>
                </Link>
              </li>

              {/* Payment */}
              <li className="nav-item">
                <Link to="/admin/payment" className="nav-link">
                  <i className="fas fa-wallet menu-icon" style={{ color: "#4caf50" }}></i>
                  <span>Payment</span>
                </Link>
              </li>

              {/* Persons Dropdown */}
              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#sidebarPersons"
                  data-bs-toggle="collapse"
                  aria-expanded="false"
                  aria-controls="sidebarPersons"
                >
                  <i className="fas fa-users menu-icon" style={{ color: "#ff9800" }}></i>
                  <span>Persons</span>
                </a>
                <div className="collapse" id="sidebarPersons" data-bs-parent="#sidebarMenu">
                  <ul className="nav flex-column ms-2 ps-3">
                    <li>
                      <Link to="/admin/persons/tenant" className="nav-link">Tenant</Link>
                    </li>
                    <li>
                      <Link to="/admin/persons/addtenant" className="nav-link">Add Tenant</Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* Hostel Dropdown */}
              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#sidebarProperty"
                  data-bs-toggle="collapse"
                  aria-expanded="false"
                  aria-controls="sidebarProperty"
                >
                  <i className="fas fa-city menu-icon" style={{ color: "#9c27b0" }}></i>
                  <span>Hostel</span>
                </a>
                <div className="collapse" id="sidebarProperty" data-bs-parent="#sidebarMenu">
                  <ul className="nav flex-column ms-2 ps-3">
                    <li>
                      <Link to="/admin/property/rooms" className="nav-link">Hostels</Link>
                    </li>
                    <li>
                      <Link to="/admin/temporarystay" className="nav-link">Temporary Stay</Link>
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
                  <i className="fas fa-clipboard-list menu-icon" style={{ color: "#2196f3" }}></i>
                  <span>Transactions</span>
                </a>
                <div className="collapse" id="sidebarTransactions" data-bs-parent="#sidebarMenu">
                  <ul className="nav flex-column ms-2 ps-3">
                    <li>
                      <Link to="/admin/onlinetransaction" className="nav-link">Online</Link>
                    </li>
                    <li>
                      <Link to="/admin/offlinetransaction" className="nav-link">Offline</Link>
                    </li>
                    <li>
                      <Link to="/admin/dues" className="nav-link">Dues</Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* Direct Links */}
              <li className="nav-item">
                <Link to="/admin/complaints" className="nav-link">
                  <i className="fas fa-envelope-open-text menu-icon" style={{ color: "#e91e63" }}></i>
                  <span>Complaints</span>
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/admin/foodmenu" className="nav-link">
                  <i className="fas fa-utensils menu-icon" style={{ color: "#ffc107" }}></i>
                  <span>Foodmenu</span>
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/admin/notifications" className="nav-link">
                  <i className="fas fa-bell menu-icon" style={{ color: "#00bcd4" }}></i>
                  <span>Notifications</span>
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/admin/subscription" className="nav-link">
                  <i className="fas fa-credit-card menu-icon" style={{ color: "#795548" }}></i>
                  <span>Subscription</span>
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/admin/reports" className="nav-link">
                  <i className="fas fa-chart-bar menu-icon" style={{ color: "#3f51b5" }}></i>
                  <span>Reports</span>
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/admin/chat" className="nav-link">
                  <i className="fas fa-comments menu-icon" style={{ color: "#009688" }}></i>
                  <span>Chat</span>
                </Link>
              </li>

              <li className="nav-item">
                <Link to="/admin/settings" className="nav-link">
                  <i className="fas fa-cog menu-icon" style={{ color: "#0ea5a4" }}></i>
                  <span>Settings</span>
                </Link>
              </li>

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