import React, { useEffect, useMemo, useState, useCallback } from "react";
import ApexCharts from "apexcharts";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { FaBuilding, FaUserFriends, FaRupeeSign } from "react-icons/fa";
import { Link } from "react-router-dom";
import axios from "axios";

// API base - set REACT_APP_API_URL in env or defaults to localhost:8000
const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:8000").replace(/\/$/, "");

function getRawToken() {
  // check common storage keys
  const keys = [
    "token",
    "authToken",
    "access_token",
    "accessToken",
    "jwt",
    "auth_token",
    "auth",
    "sessionToken",
    "access",
  ];
  for (const k of keys) {
    const v = localStorage.getItem(k) || sessionStorage.getItem(k);
    if (v) return String(v).replace(/^(Bearer|Token)\s+/i, "");
  }
  if (typeof window !== "undefined" && window.__TOKEN__) return window.__TOKEN__;
  return null;
}

function makeAuthHeader() {
  const token = getRawToken();
  if (!token) return null;
  return { Authorization: `Bearer ${token}` };
}

/**
 * Helper: try multiple GET endpoints (variants) and return the first successful response.data
 * - Accepts array of path variants (leading slash). Example: ['/api/v1/hostels', '/api/hostels']
 * - Tries header auth first (if token present), then cookie-based withCredentials
 * - Returns { data, url, status } on success or throws last error/response
 */
const tryGet = async (pathVariants = []) => {
  const token = getRawToken();
  const headerObj = token ? { Authorization: `Bearer ${token}` } : null;

  // Try header-auth first (if token)
  if (headerObj) {
    for (const p of pathVariants) {
      const url = `${API_BASE}${p}`;
      try {
        console.log(`[Dashboard] GET (header) ${url}`);
        const res = await axios.get(url, { headers: { "Content-Type": "application/json", ...headerObj }, validateStatus: () => true });
        console.log(`[Dashboard] Response ${res.status} ${url}`, res.data);
        if (res && res.status === 200) return { data: res.data, url, status: res.status };
        if (res && (res.status === 401 || res.status === 403)) {
          // auth failed with token; throw so UI can prompt re-login
          const err = new Error("Unauthorized");
          err.response = res;
          throw err;
        }
      } catch (err) {
        console.warn(`[Dashboard] header attempt failed for ${url}`, err && err.response ? err.response.status : err);
        // try next
      }
    }
  }

  // Try cookie-based (withCredentials)
  for (const p of pathVariants) {
    const url = `${API_BASE}${p}`;
    try {
      console.log(`[Dashboard] GET (cookie) ${url}`);
      const res = await axios.get(url, { withCredentials: true, headers: { "Content-Type": "application/json" }, validateStatus: () => true });
      console.log(`[Dashboard] Response ${res.status} ${url}`, res.data);
      if (res && res.status === 200) return { data: res.data, url, status: res.status };
      if (res && (res.status === 401 || res.status === 403)) {
        const err = new Error("Unauthorized");
        err.response = res;
        throw err;
      }
    } catch (err) {
      console.warn(`[Dashboard] cookie attempt failed for ${url}`, err && err.response ? err.response.status : err);
    }
  }

  // nothing worked
  const e = new Error("All attempts failed");
  throw e;
};

const FeeCollectionCard = ({ feeData }) => {
  const data = feeData && feeData.length
    ? feeData
    : [
        { name: "Collected", value: 76 },
        { name: "Pending", value: 23 },
        { name: "Overdue", value: 1 },
      ];
  const COLORS = ["rgb(70, 169, 235)", "rgb(253, 245, 0)", "#dc3545"];
  return (
    <div className="card mb-4">
      <div className="card-header">
        <h4 className="card-title">Revenue Overview</h4>
      </div>
      <div className="card-body pt-0">
        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="value"
                label
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [hostels, setHostels] = useState([]);
  const [feeData, setFeeData] = useState([]);
  const [supportSummary, setSupportSummary] = useState({});
  const [loading, setLoading] = useState(true);

  // auth UI states
  const [authMissing, setAuthMissing] = useState(false);
  const [authErrorMessage, setAuthErrorMessage] = useState("");

  // fetch data on mount
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setAuthMissing(false);
    setAuthErrorMessage("");

    (async () => {
      try {
        // hostels: try these variants
        const hostelsTry = ["/api/v1/hostels?page=1&page_size=1000", "/api/hostels?page=1&page_size=1000", "/api/v1/hostels", "/api/hostels"];
        const revenueTry = ["/api/v1/revenue", "/api/revenue", "/api/v1/fees", "/api/fees", "/api/v1/reports/dashboard", "/api/v1/reports"];
        const supportTry = ["/api/v1/support/summary", "/api/support/summary", "/api/v1/support", "/api/support"];

        // fetch hostels
        let hostelsData = null;
        try {
          const h = await tryGet(hostelsTry);
          hostelsData = h.data;
          console.log("[Dashboard] hostels fetched from", h.url);
        } catch (err) {
          console.warn("[Dashboard] hostels fetch failed:", err && err.response ? err.response.status : err.message);
          // If the error has response and it's 401/403 -> show auth card
          if (err && err.response && (err.response.status === 401 || err.response.status === 403)) {
            if (mounted) {
              setAuthMissing(true);
              setAuthErrorMessage(getRawToken() ? "Token invalid/expired. Please login again." : "Authentication required — no token found. If backend uses cookies, ensure CORS allows credentials.");
            }
            return;
          }
        }

        // fetch revenue
        let revenueData = null;
        try {
          const r = await tryGet(revenueTry);
          revenueData = r.data;
          console.log("[Dashboard] revenue fetched from", r.url);
        } catch (err) {
          console.warn("[Dashboard] revenue fetch failed:", err && err.response ? err.response.status : err.message);
        }

        // fetch support summary
        let supportData = null;
        try {
          const s = await tryGet(supportTry);
          supportData = s.data;
          console.log("[Dashboard] support fetched from", s.url);
        } catch (err) {
          console.warn("[Dashboard] support fetch failed:", err && err.response ? err.response.status : err.message);
        }

        // Normalize hostels data
        if (mounted) {
          if (hostelsData) {
            // hostelsData may be { items: [...] } or plain array or { data: [...] }
            const items = Array.isArray(hostelsData.items)
              ? hostelsData.items
              : Array.isArray(hostelsData)
              ? hostelsData
              : Array.isArray(hostelsData.data)
              ? hostelsData.data
              : [];
            if (items.length) {
              const normalized = items.map((h) => ({
                id: h.id ?? h._id ?? h.hostel_id ?? Math.random(),
                name: h.name ?? h.title ?? h.hostelName ?? "Unnamed Hostel",
                city: h.city ?? h.location ?? h.city_name ?? "",
                students: typeof h.students === "number" ? h.students : Number(h.student_count ?? h.occupancy ?? 0),
                active: typeof h.active !== "undefined" ? !!h.active : (h.status ? String(h.status).toLowerCase() === "active" : true),
                monthlyRevenue: Number(h.monthlyRevenue ?? h.monthly_revenue ?? h.revenue_monthly ?? 0),
              }));
              setHostels(normalized);
            } else {
              // if backend returned empty array, set to empty so UI shows "No hostels found."
              setHostels([]);
            }
          } else {
            // fallback demo hostels (keep minimal fallback)
            setHostels([
              { id: 1, name: "Sunrise Hostel", city: "Hyderabad", students: 320, active: true, monthlyRevenue: 45000 },
              { id: 2, name: "Green Stay", city: "Bangalore", students: 180, active: true, monthlyRevenue: 30000 },
              { id: 3, name: "Royal PG", city: "Delhi", students: 150, active: false, monthlyRevenue: 0 },
              { id: 4, name: "Blue Roof", city: "Chennai", students: 210, active: true, monthlyRevenue: 38000 },
            ]);
          }

          // Normalize revenue: prefer array of {name,value}, else object mapping
          if (revenueData) {
            const rItems = Array.isArray(revenueData.items) ? revenueData.items : Array.isArray(revenueData) ? revenueData : Array.isArray(revenueData.data) ? revenueData.data : null;
            if (rItems && rItems.length) {
              setFeeData(rItems);
            } else if (revenueData && typeof revenueData === "object") {
              const mapped = [];
              if (typeof revenueData.collected !== "undefined") mapped.push({ name: "Collected", value: Number(revenueData.collected) });
              if (typeof revenueData.pending !== "undefined") mapped.push({ name: "Pending", value: Number(revenueData.pending) });
              if (typeof revenueData.overdue !== "undefined") mapped.push({ name: "Overdue", value: Number(revenueData.overdue) });
              if (mapped.length) setFeeData(mapped);
              else setFeeData([{ name: "Collected", value: 76 }, { name: "Pending", value: 23 }, { name: "Overdue", value: 1 }]);
            } else {
              setFeeData([{ name: "Collected", value: 76 }, { name: "Pending", value: 23 }, { name: "Overdue", value: 1 }]);
            }
          } else {
            setFeeData([{ name: "Collected", value: 76 }, { name: "Pending", value: 23 }, { name: "Overdue", value: 1 }]);
          }

          // Support summary normalization
          if (supportData && typeof supportData === "object") {
            const summary = {
              total: Number(supportData.total ?? supportData.count ?? supportData.tickets_total ?? 0),
              resolved: Number(supportData.resolved ?? supportData.closed ?? 0),
              pending: Number(supportData.pending ?? supportData.open ?? 0),
              avgResponseHours: Number(supportData.avgResponseHours ?? supportData.avg_response_hours ?? supportData.avg_response ?? 0),
            };
            setSupportSummary(summary);
          } else {
            setSupportSummary({ total: 42, resolved: 38, pending: 4, avgResponseHours: 2 });
          }
        }
      } catch (err) {
        console.error("[Dashboard] Unexpected fetch error:", err);
        if (mounted) {
          setSupportSummary({ total: 42, resolved: 38, pending: 4, avgResponseHours: 2 });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Derived values
  const revenueCollected = useMemo(() => hostels.reduce((s, h) => s + (Number(h.monthlyRevenue || 0)), 0), [hostels]);
  const activePercent = useMemo(() => {
    if (!hostels.length) return 0;
    const activeCount = hostels.filter((h) => h.active).length;
    return Math.round((activeCount / hostels.length) * 100);
  }, [hostels]);

  // Safe ApexCharts rendering: destroy previous instance + retry if container not ready
  useEffect(() => {
    let chart = null;
    let destroyed = false;

    async function renderChart() {
      try {
        const el = document.querySelector("#cashflow");
        if (!el) {
          if (!destroyed) setTimeout(renderChart, 60);
          return;
        }
        // ensure positive height
        const rect = el.getBoundingClientRect();
        if (rect.height === 0) {
          if (!destroyed) setTimeout(renderChart, 80);
          return;
        }

        // destroy any previous
        if (window.__APEX_CASHFLOW_INSTANCE__) {
          try { window.__APEX_CASHFLOW_INSTANCE__.destroy(); } catch (e) {}
          window.__APEX_CASHFLOW_INSTANCE__ = null;
        }

        chart = new ApexCharts(el, {
          chart: { type: "radialBar", height: 220 },
          series: [activePercent],
          labels: ["Active Hostels"],
          colors: ["#10B981"],
          plotOptions: {
            radialBar: {
              hollow: { size: "60%" },
              dataLabels: {
                name: { show: true, fontSize: "12px" },
                value: { show: true, fontSize: "22px", formatter: (val) => `${val}%` },
              },
            },
          },
          stroke: { lineCap: "round" },
          grid: { padding: { bottom: 0 } },
        });
        await chart.render();
        window.__APEX_CASHFLOW_INSTANCE__ = chart;
      } catch (err) {
        console.warn("[Dashboard] Apex render failed (retrying):", err);
        if (!destroyed) setTimeout(renderChart, 100);
      }
    }

    renderChart();

    return () => {
      destroyed = true;
      try { if (window.__APEX_CASHFLOW_INSTANCE__) { window.__APEX_CASHFLOW_INSTANCE__.destroy(); window.__APEX_CASHFLOW_INSTANCE__ = null; } } catch (e) {}
    };
  }, [activePercent]);

  const toggleHostel = (id) =>
    setHostels((prev) => prev.map((h) => (h.id === id ? { ...h, active: !h.active } : h)));

  const currencyFormat = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

  return (
    <div className="wraperclass">
      <div className="page-wrapper">
        <div className="page-content">
          <div className="container-fluid">
            {/* Page Title */}
            <div className="row">
              <div className="col-sm-12">
                <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                  <h4 className="page-title">Superadmin Dashboard</h4>
                  <div>
                    <ol className="breadcrumb mb-0">
                      <li className="breadcrumb-item"><Link to="/superadmin/dashboard">stayway</Link></li>
                      <li className="breadcrumb-item active">Superadmin Dashboard</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            {/* auth notice */}
            {authMissing && (
              <div className="row">
                <div className="col-12">
                  <div className="card mb-3">
                    <div className="card-body">
                      <h5 className="mb-2">Authentication required</h5>
                      <p className="text-muted mb-2">{authErrorMessage || "Login is required to fetch live backend data."}</p>
                      <Link to="/login" className="btn btn-primary">Go to Login</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="card"><div className="card-body text-center py-5">Loading Dashboard...</div></div>
            ) : (
              <>
                {/* Top cards */}
                <div className="row mt-3 g-3">
                  <div className="col-md-3 col-sm-12">
                    <Link to="/superadmin/hostel-list" style={{ textDecoration: "none" }}>
                      <div className="card h-100 shadow-sm bg-corner-img">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-blue"><FaBuilding size={18} color="#fff" /></div>
                          <div>
                            <p className="mb-1 text-muted text-uppercase">Total Hostels</p>
                            <h4 className="m-0">{hostels.length}</h4>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>

                  <div className="col-md-3 col-sm-12">
                    <Link to="/superadmin/hostel-list" style={{ textDecoration: "none" }}>
                      <div className="card h-100 shadow-sm bg-corner-img">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-purple"><FaBuilding size={18} color="#fff" /></div>
                          <div>
                            <p className="mb-1 text-muted text-uppercase">Active Hostels</p>
                            <h4 className="m-0">{hostels.filter(h => h.active).length}</h4>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>

                  <div className="col-md-3 col-sm-12">
                    <Link to="/superadmin/hostel-list" style={{ textDecoration: "none" }}>
                      <div className="card h-100 shadow-sm bg-corner-img">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-green"><FaUserFriends size={16} color="#fff" /></div>
                          <div>
                            <p className="mb-1 text-muted text-uppercase">Students</p>
                            <h4 className="m-0">{hostels.reduce((s,h)=>s + (Number(h.students||0)),0)}</h4>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>

                  <div className="col-md-3 col-sm-12">
                    <Link to="/superadmin/payment" style={{ textDecoration: "none" }}>
                      <div className="card h-100 shadow-sm bg-corner-img">
                        <div className="card-body d-flex align-items-center gap-3">
                          <div className="icon-circle gradient-red"><FaRupeeSign size={16} color="#fff" /></div>
                          <div>
                            <p className="mb-1 text-muted text-uppercase">Monthly Revenue</p>
                            <h4 className="m-0">{currencyFormat(revenueCollected)}</h4>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                </div>

                {/* Main section */}
                <div className="row justify-content-center mt-4">
                  {/* Left column */}
                  <div className="col-md-12 col-lg-6">
                    <div className="card mb-4">
                      <div className="card-header"><h4 className="card-title">Active Hostels</h4></div>
                      <div className="card-body pt-0 text-center">
                        <div id="cashflow" className="apex-charts pill-bar" style={{ height: 220 }}></div>
                        <p className="text-muted mt-2">
                          Active: {hostels.filter(h => h.active).length} • Inactive: {hostels.filter(h => !h.active).length}
                        </p>
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-header"><h4 className="card-title">Hostel List / Clients</h4></div>
                      <div className="card-body pt-0">
                        <div className="table-responsive">
                          <table className="table table-striped mb-0">
                            <thead className="table-light text-nowrap">
                              <tr>
                                <th>#</th>
                                <th>Hostel Name</th>
                                <th>City</th>
                                <th>Students</th>
                                <th>Status</th>
                                <th className="text-end">Action</th>
                              </tr>
                            </thead>
                            <tbody className="text-nowrap">
                              {hostels.map((h, idx) => (
                                <tr key={h.id}>
                                  <td>{idx + 1}</td>
                                  <td>{h.name}</td>
                                  <td>{h.city}</td>
                                  <td>{h.students}</td>
                                  <td>
                                    {h.active ? (
                                      <span className="badge bg-success-subtle text-success">Active</span>
                                    ) : (
                                      <span className="badge bg-secondary-subtle text-secondary">Inactive</span>
                                    )}
                                  </td>
                                  <td className="text-end">
                                    <button
                                      className={`btn btn-sm equal-btn me-2 ${h.active ? "btn-outline-danger" : "btn-outline-primary"}`}
                                      onClick={() => toggleHostel(h.id)}
                                    >
                                      {h.active ? "Deactivate" : "Activate"}
                                    </button>
                                  </td>
                                </tr>
                              ))}
                              {hostels.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">No hostels found.</td></tr>}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right column - FeeCollectionCard replaces old Revenue Overview */}
                  <div className="col-md-12 col-lg-6">
                    <FeeCollectionCard feeData={feeData} />

                    <div className="card">
                      <div className="card-header"><h4 className="card-title">Support / Service Summary</h4></div>
                      <div className="card-body pt-0">
                        <div className="row g-2 mb-3">
                          <div className="col-6">
                            <div className="p-3 border rounded">
                              <p className="mb-1 text-muted">Total Tickets</p>
                              <h5 className="m-0">{supportSummary.total}</h5>
                            </div>
                          </div>
                          <div className="col-6">
                            <div className="p-3 border rounded">
                              <p className="mb-1 text-muted">Resolved</p>
                              <h5 className="m-0 text-success">{supportSummary.resolved}</h5>
                            </div>
                          </div>
                          <div className="col-6 mt-2">
                            <div className="p-3 border rounded">
                              <p className="mb-1 text-muted">Pending</p>
                              <h5 className="m-0 text-warning">{supportSummary.pending}</h5>
                            </div>
                          </div>
                          <div className="col-6 mt-2">
                            <div className="p-3 border rounded">
                              <p className="mb-1 text-muted">Avg Response Time</p>
                              <h5 className="m-0">{supportSummary.avgResponseHours} hrs</h5>
                            </div>
                          </div>
                        </div>

                        <div className="table-responsive">
                          <table className="table mb-0">
                            <tbody>
                              <tr><td>Open Tickets</td><td className="text-end">{supportSummary.pending}</td></tr>
                              <tr><td>Resolved Tickets</td><td className="text-end">{supportSummary.resolved}</td></tr>
                              <tr><td>Avg. Response Time</td><td className="text-end">{supportSummary.avgResponseHours} hrs</td></tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
            {/* Footer */}
            <footer className="footer d-print-none mt-5">
              <div className="container-fluid">
                <p className="text-muted mb-0 text-end">
                  Developed by <span className="fw-bold">Design Career Metrics</span>
                </p>
              </div>
            </footer>
          </div>
        </div>
      </div>

      {/* Inline CSS for Equal Buttons */}
      <style>
        {`
          .equal-btn { min-width: 110px; text-align: center; }
          .icon-circle { width: 40px; height: 40px; border-radius: 10px; display:flex; align-items:center; justify-content:center; box-shadow: 0 8px 20px rgba(15,23,42,0.06); transition: transform .18s ease, box-shadow .18s ease; }
          .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
          .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }
          .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
          .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
          .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
          .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
          .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
          .card { border-radius: 12px; }
          @media (max-width: 991px) { .page-title-box { gap: 8px; } }
          @media (max-width: 720px) { .donut-occupancy-wrapper { flex-direction: column; align-items: stretch; } .donut-occupancy-wrapper > div { width: 100% !important; max-width: none !important; } .donut-svg-box { margin-bottom: 12px; } }
          @media (max-width: 520px) { .icon-circle { width: 36px; height: 36px; border-radius: 8px; } .page-title { font-size: 18px; } }
        `}
      </style>
    </div>
  );
};

export default Dashboard;