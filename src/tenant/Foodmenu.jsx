// src/tenant/Foodmenu.jsx
import React, { useEffect, useState } from "react";
import { BiFoodMenu } from "react-icons/bi";
import { Link } from "react-router-dom";
import axiosClient from "../Utils/axiosClient.jsx"; // ✅ make sure this path is correct for your project

const Foodmenu = () => {
  const [weekMenu, setWeekMenu] = useState({});
  const [selectedDay, setSelectedDay] = useState(
    new Date().toLocaleDateString("en-US", { weekday: "long" })
  );
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const todayMenu = weekMenu[selectedDay] || {};

  // ✅ Convert backend response into week object
  function mapBackendToWeekMenu(data) {
    const menu = {};
    data.forEach((entry) => {
      const date = new Date(entry.date);
      const day = date.toLocaleDateString("en-US", { weekday: "long" });
      if (!menu[day]) {
        menu[day] = { breakfast: "", lunch: "", snacks: "", dinner: "" };
      }

      const meal = (entry.meal_type || "").toLowerCase();
      const items = Array.isArray(entry.items)
        ? entry.items.join(", ")
        : String(entry.items || "");

      if (meal.includes("breakfast")) menu[day].breakfast = items;
      else if (meal.includes("lunch")) menu[day].lunch = items;
      else if (meal.includes("snack")) menu[day].snacks = items;
      else if (meal.includes("dinner")) menu[day].dinner = items;
    });

    return menu;
  }

  // ✅ Fetch from backend
  useEffect(() => {
    let mounted = true;
    async function fetchMenu() {
      try {
        setLoading(true);
        const res = await axiosClient.get("/api/v1/mess-menu");
        if (!mounted) return;
        if (Array.isArray(res.data)) {
          const mapped = mapBackendToWeekMenu(res.data);
          setWeekMenu(mapped);
          setLoadError("");
        } else {
          setLoadError("Unexpected response format from backend.");
        }
      } catch (err) {
        console.error("Failed to fetch menu:", err);
        if (mounted) {
          setLoadError("⚠ Unable to load menu from backend.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchMenu();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className={`page-wrapper ${darkMode ? "dark-mode" : ""}`}>
      <div className="page-content container-fluid">
        {/* Error */}
        {loadError && (
          <div className="alert alert-warning text-center">{loadError}</div>
        )}

        {/* Page Title */}
        <div className="row">
          <div className="col-sm-12">
            <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
              <h4 className="page-title">Food Menu</h4>
              <div>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item">
                    <Link to="/tenant/dashboard">stayway</Link>
                  </li>
                  <li className="breadcrumb-item active">Food Menu</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* === Selected Day Menu Section === */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="mb-0">Menu - {selectedDay}</h4>
               
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-4">Loading menu...</div>
                ) : Object.keys(todayMenu).length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    No menu available for {selectedDay}.
                  </div>
                ) : (
                  <div className="row">
                    {/* Breakfast */}
                    <div className="col-md-3 col-12 mb-3">
                      <div className="card shadow-sm h-100 inner-card">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-green">
                            <BiFoodMenu size={18} color="#fff" />
                          </div>
                          <div>
                            <p className="text-success fw-bold text-uppercase fs-13">
                              Breakfast
                            </p>
                            <h4 className="fw-medium">{todayMenu.breakfast || "—"}</h4>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Lunch */}
                    <div className="col-md-3 col-12 mb-3">
                      <div className="card shadow-sm h-100 inner-card">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-yellow">
                            <BiFoodMenu size={18} color="#fff" />
                          </div>
                          <div>
                            <p className="text-warning fw-bold text-uppercase fs-13">
                              Lunch
                            </p>
                            <h4 className="fw-medium">{todayMenu.lunch || "—"}</h4>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Snacks */}
                    <div className="col-md-3 col-12 mb-3">
                      <div className="card shadow-sm h-100 inner-card">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-blue">
                            <BiFoodMenu size={18} color="#fff" />
                          </div>
                          <div>
                            <p className="text-primary fw-bold text-uppercase fs-13">
                              Snacks
                            </p>
                            <h4 className="fw-medium">{todayMenu.snacks || "—"}</h4>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Dinner */}
                    <div className="col-md-3 col-12 mb-3">
                      <div className="card shadow-sm h-100 inner-card">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-red">
                            <BiFoodMenu size={18} color="#fff" />
                          </div>
                          <div>
                            <p className="text-danger fw-bold text-uppercase fs-13">
                              Dinner
                            </p>
                            <h4 className="fw-medium">{todayMenu.dinner || "—"}</h4>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* === Weekly Menu Table === */}
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">📅 Weekly Menu</h5>
          </div>
          <div className="card-body table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-light text-nowrap">
                <tr>
                  <th>Day</th>
                  <th>Breakfast</th>
                  <th>Lunch</th>
                  <th>Snacks</th>
                  <th>Dinner</th>
                </tr>
              </thead>
              <tbody className="text-nowrap">
                {Object.keys(weekMenu).length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-3">
                      No data available
                    </td>
                  </tr>
                ) : (
                  Object.keys(weekMenu).map((day, i) => (
                    <tr
                      key={i}
                      onClick={() => setSelectedDay(day)}
                      className={`clickable-row ${
                        day === selectedDay ? "table-active" : ""
                      }`}
                    >
                      <td className="fw-bold">{day}</td>
                      <td>{weekMenu[day].breakfast || "—"}</td>
                      <td>{weekMenu[day].lunch || "—"}</td>
                      <td>{weekMenu[day].snacks || "—"}</td>
                      <td>{weekMenu[day].dinner || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <footer className="footer d-print-none mt-5">
          <div className="container-fluid">
            <p className="text-muted mb-0 text-end">
              Developed by <span className="fw-bold">Design Career Metrics</span>
            </p>
          </div>
        </footer>

        {/* Styles */}
        <style>{`
          .icon-circle {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            display:flex;
            align-items:center;
            justify-content:center;
            box-shadow: 0 8px 20px rgba(15,23,42,0.06);
            transition: transform .18s ease, box-shadow .18s ease;
          }
          .card.h-100:hover .icon-circle { transform: translateY(-4px); }
          .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
          .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
          .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
          .gradient-yellow { background: linear-gradient(135deg, #f59e0b, #fcd34d); }
          .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
          .clickable-row:hover { background: #f8f9fa; cursor:pointer; }
          .table-responsive { overflow-x:auto; }
        `}</style>
      </div>
    </div>
  );
};

export default Foodmenu;