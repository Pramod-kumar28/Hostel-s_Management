
// src/ReportPage.jsx
import React, { useEffect, useMemo, useState, useRef } from "react";
import { FaWallet, FaBuilding, FaUserFriends } from "react-icons/fa";
import { MdOutlineReportProblem } from "react-icons/md";
import { Link } from "react-router-dom";
import axios from "axios";

/**
 * Full working ReportPage.jsx
 * - All components in one file (DonutOccupancy, AdvancedMonthlyChart, AdminComplaints)
 * - Axios backend calls with fallbacks to dummy data
 * - Complete CSS included (donut + chart + cards + complaints)
 *
 * Drop this file into src/ and import it where needed.
 */

/* -------------------- Helpers & config -------------------- */
const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "");
const fmt = (v) => `₹${Number(v || 0).toLocaleString()}`;
const todayISO = () => new Date().toISOString().slice(0, 10);

const PRIORITY_COLORS = {
  Low: "#6c757d",
  Medium: "#f59e0b",
  High: "#dc2626",
};

/* -------------------- AdvancedMonthlyChart -------------------- */
function AdvancedMonthlyChart({ monthlyIncome = [] }) {
  // data fallback (keeps stable shape)
  const data = monthlyIncome && monthlyIncome.length
    ? monthlyIncome
    : [
        { month: "Jan", amount: 50000 },
        { month: "Feb", amount: 60000 },
        { month: "Mar", amount: 55000 },
        { month: "Apr", amount: 70000 },
        { month: "May", amount: 65000 },
        { month: "Jun", amount: 75000 },
        { month: "Jul", amount: 80000 },
        { month: "Aug", amount: 72000 },
        { month: "Sep", amount: 69000 },
        { month: "Oct", amount: 77000 },
        { month: "Nov", amount: 81000 },
        { month: "Dec", amount: 85000 },
      ];

  // layout
  const margin = { top: 24, right: 20, bottom: 36, left: 60 };
  const height = 260;
  const width = Math.max(520, data.length * 52); // large enough for 12 points

  const amounts = data.map((d) => Number(d.amount || 0));
  const maxA = Math.max(...amounts, 1);
  const minA = Math.min(...amounts, 0);

  const points = data.map((d, i) => {
    const x = margin.left + (i * (width - margin.left - margin.right)) / (Math.max(data.length - 1, 1));
    const y =
      margin.top +
      ((maxA - Number(d.amount || 0)) / (maxA - minA || 1)) * (height - margin.top - margin.bottom);
    return { x, y, ...d };
  });

  // Build smooth-ish path: simple quadratic/straight mix (stable across renders)
  const buildPath = (pts) => {
    if (!pts.length) return "";
    if (pts.length === 1) return `M ${pts[0].x},${pts[0].y}`;
    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` Q ${p0.x},${p0.y} ${cx},${(p0.y + p1.y) / 2}`;
      d += ` T ${p1.x},${p1.y}`;
    }
    return d;
  };

  const linePath = buildPath(points);
  const areaPath =
    linePath +
    ` L ${points[points.length - 1].x},${height - margin.bottom}` +
    ` L ${points[0].x},${height - margin.bottom} Z`;

  // progressive reveal animation (hooks stable)
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [width, height, data.length]);

  // tooltip and pointer handling
  const [tip, setTip] = useState(null);
  const svgRef = useRef(null);

  const handlePointer = (ev) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const scale = rect.width / width || 1;
    const svgX = x / scale;
    // find nearest point
    let nearest = points[0];
    let minDist = Math.abs(points[0].x - svgX);
    for (let p of points) {
      const d = Math.abs(p.x - svgX);
      if (d < minDist) {
        minDist = d;
        nearest = p;
      }
    }
    setTip({
      clientX: ev.clientX,
      clientY: ev.clientY,
      x: nearest.x * scale,
      y: nearest.y * scale,
      month: nearest.month,
      amount: nearest.amount,
    });
  };

  const handleLeave = () => setTip(null);

  const gridLines = 4;
  const yTicks = Array.from({ length: gridLines + 1 }, (_, i) =>
    Math.round(minA + ((gridLines - i) / gridLines) * (maxA - minA))
  );

  const total = amounts.reduce((s, a) => s + a, 0);

  return (
    <div className="card h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="card-title mb-2">Monthly Income</h5>
          <small className="text-muted">Last 12 months</small>
        </div>

        <div style={{ overflowX: "auto", paddingBottom: 8 }}>
          <div style={{ width: "100%", maxWidth: "1100px" }}>
            <svg
              ref={svgRef}
              className="monthly-chart-svg"
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="xMidYMid meet"
              onMouseMove={handlePointer}
              onMouseLeave={handleLeave}
              style={{ display: "block", width: "100%", height: "auto" }}
              role="img"
              aria-label="Monthly income chart"
            >
              <defs>
                <linearGradient id="areaGradReport" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2b7bf6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2b7bf6" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="lineGradReport" x1="0" x2="1">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <filter id="softShadowReport" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="6" stdDeviation="10" floodOpacity="0.08" />
                </filter>
              </defs>

              {/* y gridlines & labels */}
              {yTicks.map((val, idx) => {
                const y =
                  margin.top +
                  ((maxA - val) / (maxA - minA || 1)) * (height - margin.top - margin.bottom);
                return (
                  <g key={idx}>
                    <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} stroke="#eef2f7" strokeWidth="1" />
                    <text x={12} y={y + 4} fontSize="11" fill="#6c757d">
                      {fmt(val)}
                    </text>
                  </g>
                );
              })}

              {/* area & line */}
              <path
                d={areaPath}
                fill="url(#areaGradReport)"
                opacity={0.95}
                transform={`translate(0,0) scale(1 ${progress})`}
                style={{ transformOrigin: "center top" }}
              />
              <path
                d={linePath}
                fill="none"
                stroke="url(#lineGradReport)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={1000}
                strokeDashoffset={1000 - 1000 * progress}
                filter="url(#softShadowReport)"
              />

              {/* points and labels */}
              {points.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={6} fill="#fff" stroke="#2563eb" strokeWidth="2" />
                  <circle cx={p.x} cy={p.y} r={3} fill="#2563eb" />
                  <text x={p.x} y={height - 36 + 20} textAnchor="middle" fontSize="12" fill="#6c757d">
                    {p.month}
                  </text>
                </g>
              ))}

              {/* tooltip marker */}
              {tip && (
                <g pointerEvents="none">
                  <line
                    x1={tip.x / (svgRef.current?.getBoundingClientRect().width / width)}
                    x2={tip.x / (svgRef.current?.getBoundingClientRect().width / width)}
                    y1={tip.y / (svgRef.current?.getBoundingClientRect().width / width)}
                    y2={30}
                    stroke="rgba(0,0,0,0.08)"
                    strokeDasharray="4 4"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">Total: {fmt(total)}</small>
          <small className="text-muted">Animated & Responsive</small>
        </div>
      </div>
    </div>
  );
}

/* -------------------- DonutOccupancy -------------------- */
function DonutOccupancy({ occupancyData = [], size = 290, strokeWidth = 36 }) {
  const totalRooms = occupancyData.reduce((s, f) => s + (Number(f.total) || 0), 0);
  const totalOccupied = occupancyData.reduce((s, f) => s + (Number(f.occupied) || 0), 0);
  const totalVacant = Math.max(0, totalRooms - totalOccupied);

  const percent = Math.round((totalOccupied / (totalRooms || 1)) * 100);
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const dash = (percent / 100) * circumference;

  // simple entry animation
  const [anim, setAnim] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 700;
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setAnim(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [totalOccupied, totalVacant, size]);

  return (
    <div className="donut-occupancy-wrapper" style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
      <div className="donut-svg-box" style={{ width: "40%", maxWidth: 320, aspectRatio: "1/1", minWidth: 110 }}>
        <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%" role="img" aria-label="Occupancy donut chart">
          <defs>
            <linearGradient id="donutFillReport" x1="0" x2="1">
              <stop offset="0%" stopColor="#2b7bf6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <filter id="donutShadowReport" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="8" stdDeviation="12" floodOpacity="0.06" />
            </filter>
          </defs>

          {/* background circle */}
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f3f5" strokeWidth={strokeWidth} />

          {/* occupied segment */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="url(#donutFillReport)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${dash * anim} ${circumference}`}
            strokeDashoffset={circumference * 0}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`}
            filter="url(#donutShadowReport)"
          />

          {/* center hole */}
          <circle cx={cx} cy={cy} r={r - strokeWidth / 2} fill="#fff" />

          <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f1724">
            {percent}%
          </text>
          <text x={cx} y={cy + 14} textAnchor="middle" fontSize="12" fill="#6c757d">
            Occupied
          </text>
        </svg>
      </div>

      <div style={{ minWidth: 220, flex: "1 1 240px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ width: 8, height: 8, borderRadius: 999, background: "#2b7bf6" }} />
            <div style={{ color: "#0f1724", fontWeight: 800, fontSize: 15 }}>Occupied</div>
            <div className="text-muted ms-3" style={{ fontSize: 15 }}>{totalOccupied}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ width: 8, height: 8, borderRadius: 999, background: "#e9ecef" }} />
            <div style={{ color: "#0f1724", fontWeight: 800, fontSize: 15 }}>Vacant</div>
            <div className="text-muted ms-3" style={{ fontSize: 15 }}>{totalVacant}</div>
          </div>
        </div>

        <div>
          {occupancyData.map((f, i) => {
            const pct = Math.round(((f.occupied || 0) / (f.total || 1)) * 100);
            return (
              <div key={i} className="mb-2">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{f.floor}</div>
                  <div className="text-muted" style={{ fontSize: 14 }}>{f.occupied}/{f.total}</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <div style={{ width: 8, height: 8, borderRadius: 999, background: "#2b7bf6" }} />
                  <div style={{ flex: 1 }}>
                    <div className="progress" style={{ height: 10, background: "#f1f3f5", borderRadius: 8 }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${pct}%`,
                          borderRadius: 8,
                          transition: "width 700ms ease",
                          background: "linear-gradient(90deg,#0d6efd,#06b6d4)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 720px) {
          .donut-occupancy-wrapper { gap: 10px; }
          .donut-svg-box { max-width: 280px; min-width: 180px; }
        }
        @media (max-width: 420px) {
          .donut-svg-box { max-width: 220px; min-width: 160px; }
        }
      `}</style>
    </div>
  );
}

/* -------------------- AdminComplaints (same styling as old ComplaintsManager) -------------------- */
function AdminComplaints({ initial = [] }) {
  const [complaints, setComplaints] = useState(
    initial.length
      ? initial.map((c) => ({ ...c, date: c.date || todayISO() }))
      : [
          { id: 1001, text: "Power Backup Failure", priority: "High", status: "Sent", date: todayISO() },
          { id: 1002, text: "Security Alert - Gate Lock", priority: "Medium", status: "Pending", date: todayISO() },
        ]
  );

  const [q, setQ] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  // update status
  const updateStatus = (id, status) => {
    setComplaints((p) => p.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  // remove complaint
  const remove = (id) => {
    if (!window.confirm("Delete complaint?")) return;
    setComplaints((p) => p.filter((c) => c.id !== id));
  };

  // filters
  const filtered = complaints
    .filter((c) => (filterStatus === "All" ? true : c.status === filterStatus))
    .filter((c) => (filterPriority === "All" ? true : c.priority === filterPriority))
    .filter((c) => c.text.toLowerCase().includes(q.toLowerCase()));

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "Newest") return new Date(b.date) - new Date(a.date);
    if (sortBy === "Oldest") return new Date(a.date) - new Date(b.date);
    if (sortBy === "Priority") return ["High", "Medium", "Low"].indexOf(a.priority) - ["High", "Medium", "Low"].indexOf(b.priority);
    return 0;
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-start mb-2">
        <h5 className="mb-0">Admin Complaints (sent to Superadmin)</h5>
        <div className="d-flex gap-2">
          {/* No add button here since admins only send upwards */}
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body">
          {/* controls */}
          <div className="row mb-2 g-2">
            <div className="col-md-4">
              <input className="form-control" placeholder="Search complaints..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="col-md-2">
              <select className="form-control" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option>All</option>
                <option>Pending</option>
                <option>Sent</option>
                <option>Resolved</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-control" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                <option>All</option>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option>Newest</option>
                <option>Oldest</option>
                <option>Priority</option>
              </select>
            </div>
            <div className="col-md-2 text-end">
              <small className="text-muted">{sorted.length} results</small>
            </div>
          </div>

          {/* list */}
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {sorted.length === 0 && <div className="text-muted p-3">No admin complaints found.</div>}
            <ul className="list-group list-group-flush">
              {sorted.map((c) => (
                <li key={c.id} className="list-group-item d-flex align-items-start gap-3">
                  <div style={{ width: 8, height: 48, borderRadius: 6, background: PRIORITY_COLORS[c.priority] }} />
                  <div style={{ flex: 1 }}>
                    <div className="d-flex justify-content-between">
                      <div>
                        <strong>{c.text}</strong>
                        <div className="small text-muted">Sent: {c.date}</div>
                      </div>
                      <div className="text-end">
                        <div className="small mb-1" style={{ color: PRIORITY_COLORS[c.priority], fontWeight: 600 }}>
                          {c.priority}
                        </div>
                        <div>
                          <select
                            value={c.status}
                            onChange={(e) => updateStatus(c.id, e.target.value)}
                            className="form-select form-select-sm"
                            style={{ minWidth: 120 }}
                          >
                            <option>Pending</option>
                            <option>Sent</option>
                            <option>Resolved</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 d-flex gap-2">
                      <button className="btn btn-outline-danger btn-sm" onClick={() => remove(c.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}


/* -------------------- Main ReportPage -------------------- */
export default function SuperAdminReports () {
  const [occupancyData, setOccupancyData] = useState([]);
  const [monthlyIncome, setMonthlyIncome] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // load all data from backend (or use fallbacks)
  useEffect(() => {
    let didCancel = false;
    const loadData = async () => {
      try {
        const [occRes, incRes, compRes] = await Promise.allSettled([
          axios.get(`${API_BASE}/api/reports/occupancy`),
          axios.get(`${API_BASE}/api/reports/monthly-income`),
          axios.get(`${API_BASE}/api/reports/complaints`),
        ]);

        if (!didCancel) {
          // occupancy
          if (occRes.status === "fulfilled" && Array.isArray(occRes.value.data)) {
            setOccupancyData(occRes.value.data);
          } else {
            setOccupancyData([
              { floor: "Ground Floor", total: 20, occupied: 15 },
              { floor: "1st Floor", total: 18, occupied: 14 },
              { floor: "2nd Floor", total: 22, occupied: 19 },
            ]);
          }

          // monthly income
          if (incRes.status === "fulfilled" && Array.isArray(incRes.value.data)) {
            setMonthlyIncome(incRes.value.data);
          } else {
            setMonthlyIncome([
              { month: "Jan", amount: 50000 },
              { month: "Feb", amount: 60000 },
              { month: "Mar", amount: 55000 },
              { month: "Apr", amount: 70000 },
            ]);
          }

          // complaints
          if (compRes.status === "fulfilled" && Array.isArray(compRes.value.data)) {
            setComplaints(compRes.value.data);
          } else {
            setComplaints([
              { id: 1, text: "Fan not working in Room 101", priority: "High", status: "Open", date: todayISO() },
              { id: 2, text: "Water leakage in bathroom", priority: "High", status: "In Progress", date: todayISO() },
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to load reports from backend, using fallback data", err);
        if (!didCancel) {
          setOccupancyData([
            { floor: "Ground Floor", total: 20, occupied: 15 },
            { floor: "1st Floor", total: 18, occupied: 14 },
            { floor: "2nd Floor", total: 22, occupied: 19 },
          ]);
          setMonthlyIncome([
            { month: "Jan", amount: 50000 },
            { month: "Feb", amount: 60000 },
            { month: "Mar", amount: 55000 },
            { month: "Apr", amount: 70000 },
          ]);
          setComplaints([
            { id: 1, text: "Fan not working in Room 101", priority: "High", status: "Open", date: todayISO() },
          ]);
        }
      } finally {
        if (!didCancel) setLoading(false);
      }
    };

    loadData();
    return () => { didCancel = true; };
  }, []);

  const totalIncome = useMemo(() => monthlyIncome.reduce((s, m) => s + Number(m.amount || 0), 0), [monthlyIncome]);
  const totalRooms = useMemo(() => occupancyData.reduce((s, f) => s + (Number(f.total) || 0), 0), [occupancyData]);
  const totalOccupied = useMemo(() => occupancyData.reduce((s, f) => s + (Number(f.occupied) || 0), 0), [occupancyData]);
  const complaintsCount = complaints.length;

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* Title */}
          <div className="row mb-3">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Reports</h4>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item"><Link to="/admin/dashboard">stayway</Link></li>
                  <li className="breadcrumb-item active">Reports</li>
                </ol>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="card"><div className="card-body text-center py-5">Loading reports...</div></div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="row mt-3 g-3">
                <div className="col-md-6 col-sm-12">
                  <div className="card h-100 shadow-sm bg-corner-img">
                    <div className="card-body d-flex align-items-center gap-3">
                      <div className="icon-circle gradient-blue"><FaWallet size={18} color="#fff" /></div>
                      <div>
                        <p className="mb-1 text-muted text-uppercase">Total Income</p>
                        <h4 className="mb-0 fw-medium">{fmt(totalIncome)}</h4>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 col-sm-12">
                  <div className="card h-100 shadow-sm bg-corner-img">
                    <div className="card-body d-flex align-items-center gap-3">
                      <div className="icon-circle gradient-purple"><FaBuilding size={18} color="#fff" /></div>
                      <div>
                        <h6 className="mb-1 text-muted text-uppercase">Total Rooms</h6>
                        <h4 className="mb-0 fw-medium">{totalRooms}</h4>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 col-sm-12">
                  <div className="card h-100 shadow-sm bg-corner-img">
                    <div className="card-body d-flex align-items-center gap-3">
                      <div className="icon-circle gradient-green"><FaUserFriends size={16} color="#fff" /></div>
                      <div>
                        <h6 className="mb-1 text-muted text-uppercase">Occupied</h6>
                        <h4 className="mb-0 fw-medium">{totalOccupied}</h4>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 col-sm-12">
                  <div className="card h-100 shadow-sm bg-corner-img">
                    <div className="card-body d-flex align-items-center gap-3">
                      <div className="icon-circle gradient-red"><MdOutlineReportProblem size={16} color="#fff" /></div>
                      <div>
                        <h6 className="mb-1 text-muted text-uppercase">Complaints</h6>
                        <h4 className="mb-0 fw-medium">{complaintsCount}</h4>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div className="row mt-3">
                <div className="col-lg-6 col-md-12 mb-3">
                  <div className="card h-100">
                    <div className="card-body">
                      <h5 className="card-title">Occupancy</h5>
                      <div className="mt-3">
                        <DonutOccupancy occupancyData={occupancyData} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6 col-md-12 mb-3">
                  <AdvancedMonthlyChart monthlyIncome={monthlyIncome} />
                </div>
              </div>

              {/* Admin Complaints Manager (replaces student complaints) */}
              <div className="row">
                <div className="col-12">
                  <AdminComplaints />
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

          {/* Styles (complete) */}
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
            .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
            .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }

            .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
            .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
            .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
            .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }

            .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
            .card { border-radius: 12px; }

            /* Chart specific */
            .monthly-chart-svg { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; }

            /* Complaints list styles */
            .list-group-item { border: none; border-bottom: 1px solid rgba(0,0,0,0.04); }
            .form-control, .form-select { min-height: 36px; }

            @media (max-width: 991px) { .page-title-box { gap: 8px; } }
            @media (max-width: 720px) {
              .donut-occupancy-wrapper { flex-direction: column; align-items: stretch; }
              .donut-occupancy-wrapper > div { width: 100% !important; max-width: none !important; }
              .donut-svg-box { margin-bottom: 12px; }
            }
            @media (max-width: 520px) {
              .icon-circle { width: 36px; height: 36px; border-radius: 8px; }
              .page-title { font-size: 18px; }
              svg text { font-size: 10px; }
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}
