// src/components/TemporaryResidents.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FaBed, FaHome, FaRupeeSign, FaUserCircle } from "react-icons/fa";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "");
const ENDPOINT = "/api/hostel/temporary-guests";

/** Fallback demo data (used if API fails) */
const FALLBACK = [
  {
    id: "TMP-1001",
    name: "Akash Verma",
    mobile: "+91 98765 43210",
    checkIn: "2025-09-24T10:00:00Z",
    expectedCheckout: "2025-09-28T10:00:00Z",
    status: "Active",
    idProof: "Aadhaar",
    amountDue: 1200,
  },
  {
    id: "TMP-1002",
    name: "Sahana R",
    mobile: "+91 90123 45678",
    checkIn: "2025-09-20T14:30:00Z",
    expectedCheckout: "2025-09-26T09:00:00Z",
    status: "Checked-out",
    idProof: "PAN",
    amountDue: 0,
  },
  {
    id: "TMP-1003",
    name: "Imran Khan",
    mobile: "+91 99000 01122",
    checkIn: "2025-09-25T08:00:00Z",
    expectedCheckout: "2025-09-30T11:00:00Z",
    status: "Active",
    idProof: "Voter ID",
    amountDue: 600,
  },
];

// helpers
const currency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n || 0));
const fmtDateTime = (iso) => (iso ? new Date(iso).toLocaleString("en-IN") : "-");
const daysBetween = (a, b) => {
  try {
    const d1 = new Date(a).getTime();
    const d2 = new Date(b).getTime();
    const diff = Math.max(0, d2 - d1);
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  } catch {
    return 0;
  }
};

/** Normalize backend items to the UI shape (defensive against slight API differences) */
function normalizeItem(x = {}) {
  // Try common alternatives if backend uses different keys
  const id = x.id ?? x.guestId ?? x.code ?? "";
  const name = x.name ?? x.fullName ?? x.guestName ?? "";
  const mobile = x.mobile ?? x.phone ?? x.contact ?? "";
  const checkIn = x.checkIn ?? x.check_in ?? x.checkin ?? x.arrivalAt ?? x.arrival ?? null;
  const expectedCheckout =
    x.expectedCheckout ?? x.expected_checkout ?? x.checkout ?? x.departureAt ?? x.departure ?? null;
  const status = x.status ?? x.state ?? "Active";
  const idProof = x.idProof ?? x.id_proof ?? x.identity ?? "-";
  const amountDue = Number(x.amountDue ?? x.due ?? x.balance ?? 0);

  return { id, name, mobile, checkIn, expectedCheckout, status, idProof, amountDue };
}

export default function TemporaryResidents() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All"); // All | Active | Checked-out
  const [sortKey, setSortKey] = useState("checkIn");
  const [sortDir, setSortDir] = useState("desc"); // asc | desc

  const loadData = async () => {
    setLoading(true);
    setErr("");
    setUsingFallback(false);
    try {
      const { data } = await axios.get(`${API_BASE}${ENDPOINT}`, { timeout: 10000 });
      const list = Array.isArray(data) ? data : data?.items || data?.data || [];
      if (!Array.isArray(list) || list.length === 0) {
        // treat empty/bad response as failure, fall back
        setRows(FALLBACK);
        setUsingFallback(true);
        setErr("Showing sample data (API returned empty or invalid response).");
      } else {
        setRows(list.map(normalizeItem));
      }
    } catch (e) {
      setRows(FALLBACK);
      setUsingFallback(true);
      setErr("Showing sample data (API not reachable).");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await loadData();
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = rows.filter((g) => {
      const matchQ =
        !needle ||
        g.name?.toLowerCase().includes(needle) ||
        g.mobile?.toLowerCase().includes(needle) ||
        g.id?.toLowerCase().includes(needle) ||
        g.purpose?.toLowerCase().includes(needle);
      const matchStatus = status === "All" ? true : g.status === status;
      return matchQ && matchStatus;
    });

    const sorted = [...list].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];

      if (sortKey === "amountDue") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      const as =
        new Date(av).toString() !== "Invalid Date"
          ? new Date(av).getTime()
          : String(av || "").toLowerCase();
      const bs =
        new Date(bv).toString() !== "Invalid Date"
          ? new Date(bv).getTime()
          : String(bv || "").toLowerCase();
      if (as < bs) return sortDir === "asc" ? -1 : 1;
      if (as > bs) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [rows, q, status, sortKey, sortDir]);

  const setSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const totals = useMemo(() => {
    const activeAmt = filtered
      .filter((r) => r.status === "Active")
      .reduce((s, r) => s + Number(r.amountDue || 0), 0);
    const totalAmt = filtered.reduce((s, r) => s + Number(r.amountDue || 0), 0);
    return { totalAmt, activeAmt };
  }, [filtered]);

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* Title */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Temporary Residents</h4>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item">
                    <a href="/admin/dashboard">Stayway</a>
                  </li>
                  <li className="breadcrumb-item active">Temporary Residents</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Data source banner */}
          {err ? (
            <div className="alert alert-warning d-flex justify-content-between align-items-center">
              <span>{err}</span>
              <button className="btn btn-sm btn-outline-primary" onClick={loadData}>
                Retry
              </button>
            </div>
          ) : (
            <div className="d-flex justify-content-end">
              <span
                className={`badge ${
                  usingFallback ? "bg-secondary-subtle text-secondary" : "bg-success-subtle text-success"
                }`}
              >
                {usingFallback ? "Sample Data" : "Backend Data"}
              </span>
            </div>
          )}

          {/* Summary Cards */}
          <div className="row g-3">
            <div className="col-md-6 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-yellow">
                    <FaHome size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-1 text-uppercase">Vacant Rooms</p>
                    <h4 className="mb-0 mt-1 fw-medium">{loading ? "-" : filtered.length}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-pink">
                    <FaBed size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-1 text-uppercase">Vacant Beds</p>
                    <h4 className="mb-0 mt-1 fw-medium">{loading ? "-" : filtered.length}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-purple">
                    <FaUserCircle size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-1 text-uppercase">Total Records</p>
                    <h4 className="mb-0 mt-1 fw-medium">{loading ? "-" : filtered.length}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-green">
                    <FaUserCircle size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-1 text-uppercase">Active Guests</p>
                    <h4 className="mb-0 mt-1 fw-medium">
                      {loading ? "-" : filtered.filter((r) => r.status === "Active").length}
                    </h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-red">
                    <FaRupeeSign size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-1 text-uppercase">Total Income (₹)</p>
                    <h4 className="mb-0 mt-1 fw-medium">
                      {loading ? "-" : currency(totals.totalAmt)}
                    </h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-green">
                    <FaRupeeSign size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-1 text-uppercase">Active Due (₹)</p>
                    <h4 className="mb-0 mt-1 fw-medium">
                      {loading ? "-" : currency(totals.activeAmt)}
                    </h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="card mt-4">
            <div className="card-body pb-2">
              <div className="row g-2 align-items-end">
                <div className="col-md-6 col-sm-12">
                  <label className="form-label">Search</label>
                  <input
                    className="form-control"
                    placeholder="Search by name, mobile, room, ID, purpose..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
                <div className="col-md-3 col-sm-6">
                  <label className="form-label">Status</label>
                  <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="All">All</option>
                    <option value="Active">Active</option>
                    <option value="Checked-out">Checked-out</option>
                  </select>
                </div>
                <div className="col-md-3 col-sm-6 d-flex gap-2">
                  <button type="button" className="btn btn-outline-primary w-100" onClick={loadData}>
                    Refresh
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    onClick={() => {
                      setQ("");
                      setStatus("All");
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card mt-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">Residents Table</h4>
              <div className="small text-muted">
                {loading ? "Loading…" : `Showing ${filtered.length} of ${rows.length}`}
              </div>
            </div>
            <div className="card-body pt-0">
              <div className="table-responsive table-responsive-mobile">
                <table className="table table-sm align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th role="button" onClick={() => setSort("id")} className="text-nowrap">
                        ID
                      </th>
                      <th role="button" onClick={() => setSort("name")} className="text-nowrap">
                        Guest
                      </th>
                      <th className="text-nowrap">Mobile</th>
                      <th role="button" onClick={() => setSort("checkIn")} className="text-nowrap">
                        Check-in
                      </th>
                      <th
                        role="button"
                        onClick={() => setSort("expectedCheckout")}
                        className="text-nowrap"
                      >
                        Expected Checkout
                      </th>
                      <th className="text-nowrap">Days</th>
                      <th role="button" onClick={() => setSort("amountDue")} className="text-nowrap">
                        Amount Due
                      </th>
                      <th className="text-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan="10" className="text-center text-muted py-4">
                          Loading residents…
                        </td>
                      </tr>
                    )}

                    {!loading && filtered.length === 0 && (
                      <tr>
                        <td colSpan="10" className="text-center text-muted py-4">
                          No temporary residents found.
                        </td>
                      </tr>
                    )}

                    {!loading &&
                      filtered.map((g) => {
                        const nights = daysBetween(
                          g.checkIn,
                          g.expectedCheckout || new Date().toISOString()
                        );
                        return (
                          <tr key={g.id}>
                            <td className="text-muted text-nowrap">{g.id}</td>
                            <td className="d-flex align-items-center gap-2">
                              <span className="avatar-mini d-none d-sm-grid">
                                {g.name?.charAt(0)?.toUpperCase() || "?"}
                              </span>
                              <div className="d-flex flex-column">
                                <span className="fw-semibold">{g.name}</span>
                                <small className="text-muted">{g.idProof || "-"}</small>
                              </div>
                            </td>
                            <td className="text-nowrap">
                              <a
                                href={`tel:${(g.mobile || "").replace(/\s+/g, "")}`}
                                className="text-decoration-none"
                              >
                                {g.mobile || "-"}
                              </a>
                            </td>

                            <td className="text-nowrap">{fmtDateTime(g.checkIn)}</td>
                            <td className="text-nowrap">
                              {g.expectedCheckout ? fmtDateTime(g.expectedCheckout) : "-"}
                            </td>
                            <td className="text-nowrap">{nights}</td>
                            <td className="text-nowrap">{currency(g.amountDue || 0)}</td>
                            <td className="text-nowrap">
                              {g.status === "Active" ? (
                                <span className="badge rounded text-success bg-success-subtle">
                                  Active
                                </span>
                              ) : (
                                <span className="badge rounded text-secondary bg-secondary-subtle">
                                  Checked-out
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <footer className="footer d-print-none mt-5">
              <div className="container-fluid">
                <p className="text-muted mb-0 text-end">
                  Developed by <span className="fw-bold">Design Career Metrics</span>
                </p>
              </div>
            </footer>

          {/* Inline styles to enforce table layout on mobile */}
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
            .gradient-yellow{ background: linear-gradient(135deg, #fde047, #facc15) }
            .gradient-pink{ background: linear-gradient(135deg, #db2777, #be185d)}

            .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
            .card { border-radius: 12px; }

            .avatar-mini{
              width:28px;height:28px;border-radius:50%;
              display:grid;place-items:center;
              background:#eef2ff;color:#4f46e5;
              font-weight:700;font-size:13px;
              border:1px solid #e5e7eb;
            }

            /* --- Keep real table on mobile --- */
            .table-responsive-mobile {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
              scrollbar-width: thin;
            }
            @media (max-width: 576px) {
              .table-responsive-mobile table { min-width: 820px; }
              .table td, .table th {
                padding: .55rem .5rem;
                font-size: 13px;
                vertical-align: middle;
                white-space: nowrap;
              }
              .card-header h4.card-title{ font-size: 16px; }
              .page-title { font-size: 18px; }
            }
            @media (min-width: 577px) and (max-width: 768px) {
              .table-responsive-mobile table { min-width: 900px; }
              .table td, .table th { padding: .6rem .6rem; }
            }
            .table-responsive-mobile thead th{
              position: sticky; top: 0; z-index: 2; background: var(--bs-table-bg, #fff);
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}
