
// src/page/DuesPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { FaRupeeSign, FaUserCircle } from "react-icons/fa";
import { Link } from "react-router-dom";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "");

// fallback sample data
const FALLBACK_DUES = [
  { id: 1, name: "Ravi Teja", room: 101, amount: 3000, date: "2025-09-05", status: "Pending" },
  { id: 2, name: "Anitha", room: 102, amount: 4000, date: "2025-09-03", status: "Overdue" },
  { id: 3, name: "Bharath", room: 103, amount: 2500, date: "2025-09-01", status: "Pending" },
  { id: 4, name: "Harshith", room: 104, amount: 1500, date: "2025-08-29", status: "Overdue" },
];

export default function DuesPage() {
  const [dues, setDues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const fetchDues = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(`${API_BASE}/api/dues`);
        if (!mounted) return;
        // support both array and { dues: [...] } shapes
        if (Array.isArray(res.data)) {
          setDues(res.data.map(normalize));
        } else if (Array.isArray(res.data.dues)) {
          setDues(res.data.dues.map(normalize));
        } else {
          setDues(FALLBACK_DUES.map(normalize));
          setError("Unexpected server response — using fallback data.");
        }
      } catch (err) {
        console.warn("Failed to fetch dues:", err?.message || err);
        if (!mounted) return;
        setDues(FALLBACK_DUES.map(normalize));
        setError("Failed to load from server — using fallback data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchDues();
    return () => {
      mounted = false;
    };
  }, []);

  function normalize(item) {
    // Accept many shapes from backend: amount could be string "₹3,000" or number
    const amountRaw = item.amount ?? item.due ?? 0;
    const amount =
      typeof amountRaw === "number"
        ? amountRaw
        : typeof amountRaw === "string"
        ? Number(String(amountRaw).replace(/[^0-9.-]/g, "")) || 0
        : 0;

    return {
      id: item.id ?? Date.now(),
      name: item.name ?? item.member ?? "Unknown",
      room: item.room ?? item.roomNo ?? item.roomNumber ?? "-",
      amount,
      date: item.date ?? item.dueDate ?? item.paidDate ?? "",
      status: (item.status ?? (item.active ? "Paid" : "Pending") ?? "Pending"),
    };
  }

  const stats = useMemo(() => {
    const pendingCount = dues.filter((d) => d.status?.toLowerCase() === "pending").length;
    const overdueCount = dues.filter((d) => d.status?.toLowerCase() === "overdue").length;
    const total = dues.reduce((s, d) => s + Number(d.amount || 0), 0);
    return { pendingCount, overdueCount, total };
  }, [dues]);

  const formatINR = (v) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(v || 0));

  return (
    <div className="page-wrapper">
      <div className="page-content container-fluid">
        {/* Page Title */}
        <div className="row">
          <div className="col-sm-12 mb-3">
            <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
              <h4 className="page-title">Transactions</h4>
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <Link to="/superadmin/dashboard">stayway</Link>
                </li>
                <li className="breadcrumb-item active">Dues</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card h-100 shadow-sm bg-corner-img">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="icon-circle gradient-yellow">
                  <FaRupeeSign size={18} color="#fff" />
                </div>
                <div>
                  <p className="text-warning text-uppercase mb-0 fw-normal fs-13">Pending</p>
                  <h4 className="mt-1 mb-0 fw-medium">{stats.pendingCount}</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <div className="card h-100 shadow-sm bg-corner-img">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="icon-circle gradient-red">
                  <FaRupeeSign size={18} color="#fff" />
                </div>
                <div>
                  <p className="text-danger text-uppercase mb-0 fw-normal fs-13">Overdue</p>
                  <h4 className="mt-1 mb-0 fw-medium">{stats.overdueCount}</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <div className="card h-100 shadow-sm bg-corner-img ">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="icon-circle gradient-blue">
                  <FaRupeeSign size={18} color="#fff" />
                </div>
                <div>
                  <p className="text-primary text-uppercase mb-0 fw-normal fs-13">Total dues</p>
                  <h4 className="mt-1 mb-0 fw-medium">{formatINR(stats.total)}</h4>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dues Table */}
        <div className="card">
          <div className="card-header">
            <h5 className="card-title mb-0">Students with Dues</h5>
          </div>

          <div className="card-body">
            {loading && <div className="text-center text-muted py-3">Loading dues...</div>}
            {error && (
              <div className="alert alert-warning my-2" role="alert">
                {error}
              </div>
            )}

            <div className="table-responsive horizontal-table">
              <table className="table table-striped align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ minWidth: 160 }}>Name</th>
                    <th style={{ minWidth: 80 }}>Room</th>
                    <th style={{ minWidth: 120 }}>Amount</th>
                    <th style={{ minWidth: 140 }}>Date</th>
                    <th style={{ minWidth: 110 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dues.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaUserCircle
                            className={`me-2 ${
                              d.status === "Pending" ? "text-warning" : d.status === "Overdue" ? "text-danger" : "text-success"
                            }`}
                          />
                          <div style={{ fontWeight: 600 }}>{d.name}</div>
                        </div>
                      </td>
                      <td>{d.room}</td>
                      <td>{formatINR(d.amount)}</td>
                      <td>{d.date}</td>
                      <td>
                        <span
                          className={`badge ${
                            d.status === "Pending"
                              ? "bg-warning-subtle text-warning"
                              : d.status === "Overdue"
                              ? "bg-danger-subtle text-danger"
                              : "bg-success-subtle text-success"
                          } fs-11 fw-medium px-2`}
                        >
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {dues.length === 0 && !loading && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">No records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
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
            .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
            .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }

            .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
            .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
            .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
            .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
            .gradient-yellow { background: linear-gradient(135deg, #fbbf24, #f59e0b); }

            .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
            .card { border-radius: 12px; }

            /* Keep table look on mobile: allow horizontal scroll and tighten spacing */
            .horizontal-table { overflow-x: auto; -webkit-overflow-scrolling: touch; }
            @media (max-width: 767px) {
              .table thead th { font-size: 13px; white-space: nowrap; }
              .table td, .table th { padding: 8px 10px; font-size: 13px; white-space: nowrap; }
            }
            @media (max-width: 520px) {
              .icon-circle { width: 36px; height: 36px; border-radius: 8px; }
              .page-title { font-size: 18px; }
              .table td, .table th { font-size: 12px; padding: 6px 8px; }
            }
          `}</style>
      </div>
    </div>
  );
}
