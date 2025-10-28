// src/components/SuperAdminHostels.jsx
import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function SuperAdminHostels() {
  const BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

  // initial data updated to include fields from your JSON schema
  const initialHostels = [
    {
      id: 1,
      name: "Sunrise Hostel",
      code: "SR001",
      address: "12 MG Road, Kadapa",
      city: "Kadapa",
      state: "Andhra Pradesh",
      pincode: "516001",
      phone: "+91 99033 9073",
      email: "ravi@gmail.com",
      active: true,
    },
    {
      id: 2,
      name: "Green Valley Hostel",
      code: "GV002",
      address: "45 Park Lane, Kadapa",
      city: "Kadapa",
      state: "Andhra Pradesh",
      pincode: "516002",
      phone: "+91 98765 43210",
      email: "suresh@gmail.com",
      active: true,
    },
    {
      id: 3,
      name: "Add Hostal",
      code: "AH003",
      address: "Near College Gate, Kadapa",
      city: "Kadapa",
      state: "Andhra Pradesh",
      pincode: "516003",
      phone: "+91 91234 56789",
      email: "anil@gmail.com",
      active: false,
    },
  ];

  const [hostels, setHostels] = useState(initialHostels);

  // modal states
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});

  // network / UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [authTick, setAuthTick] = useState(0); // re-fetch when auth changes

  // ---------------------
  // Auth helpers (read multiple storage keys)
  // ---------------------
  function getRawToken() {
    const keys = [
      "token",
      "authToken",
      "access_token",
      "accessToken",
      "jwt",
      "auth_token",
      "auth",
      "sessionToken",
    ];
    for (const k of keys) {
      const v = localStorage.getItem(k) || sessionStorage.getItem(k);
      if (v) return String(v).replace(/^(Bearer|Token)\s+/i, "");
    }
    return null;
  }

  function makeAuthHeader() {
    const token = getRawToken();
    if (!token) return null;
    return { Authorization: `Bearer ${token}` };
  }

  // ---------------------
  // Fetch hostels (tries Authorization header first; if missing, tries cookie withCredentials)
  // ---------------------
  const fetchHostels = useCallback(
    async (p = 1, psize = 20) => {
      setLoading(true);
      setError("");
      try {
        const headerObj = makeAuthHeader();
        const url = `${BASE}/api/v1/hostels?page=${p}&page_size=${psize}`;

        let res;
        if (headerObj && headerObj.Authorization) {
          res = await axios.get(url, { headers: { "Content-Type": "application/json", ...headerObj }, validateStatus: () => true });
        } else {
          // attempt cookie-based request
          res = await axios.get(url, { withCredentials: true, headers: { "Content-Type": "application/json" }, validateStatus: () => true });
        }

        if (res && res.status === 200) {
          const data = res.data || {};
          // allow both paginated response { items: [...] } or plain array
          const items = Array.isArray(data.items) ? data.items : Array.isArray(data) ? data : Array.isArray(res.data) ? res.data : [];
          if (items.length) setHostels(items);
          setTotal(typeof data.total === "number" ? data.total : items.length);
        } else if (res && (res.status === 401 || res.status === 403)) {
          setError(res.data?.detail || "Unauthorized. Check your login and permissions.");
        } else if (res) {
          // For other statuses, show message but keep local data
          setError(res.data?.detail || `Failed to fetch hostels (${res.status})`);
        }
      } catch (err) {
        console.error("fetchHostels error:", err);
        setError("Network error. Is the backend running?");
      } finally {
        setLoading(false);
      }
    },
    [BASE]
  );

  useEffect(() => {
    // Listen for same-tab login/logout events emitted by your LoginPage
    const onLogin = () => setAuthTick((t) => t + 1);
    const onLogout = () => setAuthTick((t) => t + 1);
    window.addEventListener("auth:login", onLogin);
    window.addEventListener("auth:logout", onLogout);
    return () => {
      window.removeEventListener("auth:login", onLogin);
      window.removeEventListener("auth:logout", onLogout);
    };
  }, []);

  useEffect(() => {
    // Try to fetch hostels when component mounts or when auth changes
    fetchHostels(page, pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, authTick]);

  // ---------------------
  // Backend actions: delete / toggle / save
  // If backend fails, fallback to local state change
  // ---------------------
  async function deleteHostel(id) {
    if (!window.confirm("Delete this hostel?")) return;
    setError("");
    try {
      const headerObj = makeAuthHeader();
      let res;
      if (headerObj && headerObj.Authorization) {
        res = await axios.delete(`${BASE}/api/v1/hostels/${id}`, { headers: { "Content-Type": "application/json", ...headerObj }, validateStatus: () => true });
      } else {
        res = await axios.delete(`${BASE}/api/v1/hostels/${id}`, { withCredentials: true, headers: { "Content-Type": "application/json" }, validateStatus: () => true });
      }

      if (res && (res.status === 200 || res.status === 204)) {
        setHostels((prev) => prev.filter((h) => h.id !== id));
      } else if (res && (res.status === 401 || res.status === 403)) {
        setError(res.data?.detail || "Unauthorized to delete hostel.");
      } else if (res) {
        // fallback to local change if server responded but not success
        setError(res.data?.detail || `Delete failed (${res.status}). Falling back to local removal.`);
        setHostels((prev) => prev.filter((h) => h.id !== id));
      } else {
        // network case: fallback
        setHostels((prev) => prev.filter((h) => h.id !== id));
      }
    } catch (err) {
      console.error("deleteHostel error:", err);
      setError("Network error on delete — removed locally.");
      setHostels((prev) => prev.filter((h) => h.id !== id));
    }
  }

  async function toggleStatus(id, status) {
    setError("");
    try {
      const headerObj = makeAuthHeader();
      let res;
      if (headerObj && headerObj.Authorization) {
        res = await axios.patch(`${BASE}/api/v1/hostels/${id}`, { active: status }, { headers: { "Content-Type": "application/json", ...headerObj }, validateStatus: () => true });
      } else {
        res = await axios.patch(`${BASE}/api/v1/hostels/${id}`, { active: status }, { withCredentials: true, headers: { "Content-Type": "application/json" }, validateStatus: () => true });
      }

      if (res && res.status === 200) {
        const updated = res.data;
        setHostels((prev) => prev.map((h) => (h.id === id ? updated : h)));
        if (selected?.id === id) setSelected(updated);
      } else if (res && (res.status === 401 || res.status === 403)) {
        setError(res.data?.detail || "Unauthorized to update hostel.");
      } else if (res) {
        setError(res.data?.detail || `Update failed (${res.status}). Updated locally.`);
        setHostels((prev) => prev.map((h) => (h.id === id ? { ...h, active: status } : h)));
      } else {
        setHostels((prev) => prev.map((h) => (h.id === id ? { ...h, active: status } : h)));
      }
    } catch (err) {
      console.error("toggleStatus error:", err);
      setError("Network error on status change — updated locally.");
      setHostels((prev) => prev.map((h) => (h.id === id ? { ...h, active: status } : h)));
    }
  }

  async function saveChanges() {
    if (!editData?.id) return;
    setError("");
    try {
      const headerObj = makeAuthHeader();
      // build payload using fields from your JSON schema
      const payload = {
        name: editData.name,
        code: editData.code,
        address: editData.address,
        city: editData.city,
        state: editData.state,
        pincode: editData.pincode,
        phone: editData.phone,
        email: editData.email,
        // keep active if present
        ...(typeof editData.active !== "undefined" ? { active: editData.active } : {}),
      };

      let res;
      if (headerObj && headerObj.Authorization) {
        res = await axios.patch(`${BASE}/api/v1/hostels/${editData.id}`, payload, { headers: { "Content-Type": "application/json", ...headerObj }, validateStatus: () => true });
      } else {
        res = await axios.patch(`${BASE}/api/v1/hostels/${editData.id}`, payload, { withCredentials: true, headers: { "Content-Type": "application/json" }, validateStatus: () => true });
      }

      if (res && res.status === 200) {
        const updated = res.data;
        setHostels((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
        setSelected(updated);
        setShowModal(false);
        setEditMode(false);
      } else if (res && (res.status === 401 || res.status === 403)) {
        setError(res.data?.detail || "Unauthorized to update hostel.");
      } else if (res) {
        setError(res.data?.detail || `Save failed (${res.status}). Saved locally.`);
        setHostels((prev) => prev.map((h) => (h.id === editData.id ? { ...h, ...editData } : h)));
        setSelected(editData);
        setShowModal(false);
        setEditMode(false);
      } else {
        // network fallback
        setHostels((prev) => prev.map((h) => (h.id === editData.id ? { ...h, ...editData } : h)));
        setSelected(editData);
        setShowModal(false);
        setEditMode(false);
      }
    } catch (err) {
      console.error("saveChanges error:", err);
      setError("Network error while saving — changes applied locally.");
      setHostels((prev) => prev.map((h) => (h.id === editData.id ? { ...h, ...editData } : h)));
      setSelected(editData);
      setShowModal(false);
      setEditMode(false);
    }
  }

  // ---------------------
  // UI helpers
  // ---------------------
  function openDetails(hostel) {
    const safeHostel = {
      ...hostel,
      name: hostel.name || "",
      code: hostel.code || "",
      address: hostel.address || "",
      city: hostel.city || "",
      state: hostel.state || "",
      pincode: hostel.pincode || "",
      phone: hostel.phone || "",
      email: hostel.email || "",
      active: typeof hostel.active !== "undefined" ? hostel.active : true,
    };
    setSelected(safeHostel);
    setEditData(safeHostel);
    setShowModal(true);
    setEditMode(false);
  }

  function closeDetails() {
    setShowModal(false);
    setSelected(null);
    setEditMode(false);
    setEditData({});
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  }

  // Pagination helpers (kept simple)
  const totalPages = Math.max(1, Math.ceil((total || hostels.length || 0) / pageSize));
  function goPrev() { if (page > 1) setPage(page - 1); }
  function goNext() { if (page < totalPages) setPage(page + 1); }

  return (
    <div className="page-wrapper">
      <div className="page-content container-fluid">
        <div className="row">
          <div className="col-sm-12">
            <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
              <h4 className="page-title">Hostels</h4>
              <div className="page-title-right">
                <ol className="breadcrumb m-0">
                  <li className="breadcrumb-item">
                    <Link to="/superadmin/dashboard">stayway</Link>
                  </li>
                  <li className="breadcrumb-item active">Hostels</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h3 className="mb-0">Hostels</h3>
            <small className="text-muted">Manage hostels (fields aligned with API schema)</small>
          </div>
          <div>
            <small className="text-muted me-2">Token: {getRawToken() ? "present" : "missing"}</small>
            <button className="btn btn-sm btn-primary" onClick={() => fetchHostels(page, pageSize)} disabled={loading}>Refresh</button>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {/* Table card */}
        <div className="card table-card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="styled-table mb-0">
                <thead>
                  <tr>
                    <th className="name-col">Name</th>
                    <th>Code</th>
                    <th>City</th>
                    <th>State</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th className="actions-col text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4">
                        Loading...
                      </td>
                    </tr>
                  ) : hostels.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-4">
                        No hostels found.
                      </td>
                    </tr>
                  ) : (
                    hostels.map((h) => (
                      <tr key={h.id} className="table-row">
                        <td>
                          <div className="hostel-cell">
                            <div>
                              <div className="hostel-name" onClick={() => openDetails(h)}>
                                {h.name}
                              </div>
                              <div className="text-muted small">
                                {h.city && h.state ? `${h.city}, ${h.state}` : h.city || h.state || ""}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{h.code ?? "-"}</td>
                        <td>{h.city ?? "-"}</td>
                        <td>{h.state ?? "-"}</td>
                        <td>{h.phone ?? "-"}</td>
                        <td>{h.email ?? "-"}</td>
                        <td>
                          <span className={`status-badge ${h.active ? "active" : "inactive"}`}>
                            {h.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="text-end">
                          {h.active ? (
                            <button
                              className="btn btn-sm btn-outline-danger me-2"
                              onClick={() => toggleStatus(h.id, false)}
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-success me-2"
                              onClick={() => toggleStatus(h.id, true)}
                            >
                              Activate
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteHostel(h.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

            </div>
          </div>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div className="text-muted">Showing page {page} of {totalPages} — {total ?? hostels.length} total</div>
          <div>
            <button className="btn btn-sm btn-outline-secondary me-2" onClick={goPrev} disabled={page <= 1}>Prev</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={goNext} disabled={page >= totalPages}>Next</button>
          </div>
        </div>

        <footer className="footer d-print-none mt-5">
          <div className="container-fluid">
            <p className="text-muted mb-0 text-end">
              Developed by <span className="fw-bold">Design Career Metrics</span>
            </p>
          </div>
        </footer>

        {/* Modal */}
        {showModal && selected && (
          <div className="modal fade show d-block" tabIndex={-1} role="dialog">
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content themed-surface">
                <div className="modal-header themed-surface">
                  <h5 className="modal-title">{editMode ? "Edit Hostel" : selected?.name}</h5>
                  <button type="button" className="btn-close" onClick={closeDetails}></button>
                </div>
                <div className="modal-body themed-surface">
                  <div className="row">
                    {/* Left */}
                    <div className="col-md-5">
                      {!editMode && <p><strong>Code:</strong> {selected.code}</p>}
                      {editMode && (
                        <input
                          type="text"
                          name="code"
                          value={editData?.code || ""}
                          onChange={handleChange}
                          className="form-control mb-2"
                          placeholder="Code"
                        />
                      )}
                    </div>

                    {/* Right */}
                    <div className="col-md-7">
                      {editMode ? (
                        <>
                          <input
                            type="text"
                            name="name"
                            value={editData?.name || ""}
                            onChange={handleChange}
                            className="form-control mb-2"
                            placeholder="Name"
                          />
                          <input
                            type="text"
                            name="address"
                            value={editData?.address || ""}
                            onChange={handleChange}
                            className="form-control mb-2"
                            placeholder="Address"
                          />
                          <div className="d-flex gap-2 mb-2">
                            <input
                              type="text"
                              name="city"
                              value={editData?.city || ""}
                              onChange={handleChange}
                              className="form-control"
                              placeholder="City"
                            />
                            <input
                              type="text"
                              name="state"
                              value={editData?.state || ""}
                              onChange={handleChange}
                              className="form-control"
                              placeholder="State"
                            />
                          </div>
                          <input
                            type="text"
                            name="pincode"
                            value={editData?.pincode || ""}
                            onChange={handleChange}
                            className="form-control mb-2"
                            placeholder="Pincode"
                          />
                          <input
                            type="text"
                            name="phone"
                            value={editData?.phone || ""}
                            onChange={handleChange}
                            className="form-control mb-2"
                            placeholder="Phone"
                          />
                          <input
                            type="email"
                            name="email"
                            value={editData?.email || ""}
                            onChange={handleChange}
                            className="form-control mb-2"
                            placeholder="Email"
                          />
                          <div className="form-check mt-2">
                            <input
                              id="activeCheck"
                              type="checkbox"
                              checked={!!editData.active}
                              onChange={(e) => setEditData((prev) => ({ ...prev, active: e.target.checked }))}
                              className="form-check-input"
                            />
                            <label htmlFor="activeCheck" className="form-check-label ms-2">Active</label>
                          </div>
                        </>
                      ) : (
                        <>
                          <p><strong>Address:</strong> {selected.address}</p>
                          <p><strong>City / State / Pincode:</strong> {selected.city} / {selected.state} / {selected.pincode}</p>
                          <p><strong>Phone:</strong> {selected.phone}</p>
                          <p><strong>Email:</strong> {selected.email}</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="modal-footer themed-surface">
                  {editMode ? (
                    <>
                      <button className="btn btn-primary" onClick={saveChanges}>Save</button>
                      <button className="btn btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                    </>
                  ) : (
                    <button className="btn btn-outline-primary" onClick={() => setEditMode(true)}>Edit</button>
                  )}
                  <button className="btn btn-secondary" onClick={closeDetails}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Styles (unchanged classnames & styling preserved) */}
        <style>{`
          /* -----------------------------
             THEME VARIABLES
             Works with: 
               - .dark on html/body, or 
               - [data-bs-theme="dark"] for Bootstrap 5.3
          --------------------------------*/
          :root {
            --bg: #ffffff;
            --surface: #ffffff;
            --card: #ffffff;
            --border: #f1f5f9;
            --muted: #64748b;
            --text: #0f172a;
            --accent: #0b5ed7;

            --row-even: #fbfdff;
            --row-hover: #eef8ff;

            --badge-active-bg: linear-gradient(90deg,#d1fae5,#b7f5d1);
            --badge-active-text: #065f46;
            --badge-inactive-bg: linear-gradient(90deg,#fee2e2,#ffd1d1);
            --badge-inactive-text: #7f1d1d;

            --shadow: 0 6px 18px rgba(14,50,80,0.06);
          }

          .dark, [data-bs-theme="dark"] {
            --bg: #0b0b0c;             /* page bg */
            --surface: #121214;        /* modal/header/footers */
            --card: #0f0f10;           /* cards/tables */
            --border: #1e232a;         /* dividers */
            --muted: #9aa4b2;          /* secondary text */
            --text: #e5e7eb;           /* primary text */
            --accent: #60a5fa;         /* links/interactive */

            --row-even: #111214;       /* zebra */
            --row-hover: #17191d;      /* hover */

            --badge-active-bg: linear-gradient(90deg,#0f5132,#145a3a);
            --badge-active-text: #c7f9e1;
            --badge-inactive-bg: linear-gradient(90deg,#5a1f1f,#702525);
            --badge-inactive-text: #ffd8d8;

            --shadow: 0 8px 22px rgba(0,0,0,0.45);
          }

          /* Page wrapper picks background + default text */
          .page-wrapper, .page-content {
            background: var(--bg);
            color: var(--text);
          }

          .themed-surface {
            background: var(--surface) !important;
            color: var(--text) !important;
            border-color: var(--border) !important;
          }

          .table-card {
            border-radius: 12px;
            overflow: hidden;
            background: var(--card);
            box-shadow: var(--shadow);
            border: 1px solid var(--border);
          }

          .styled-table {
            width: 100%;
            border-collapse: collapse;
            font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
            color: var(--text);
            background: var(--card);
          }

          /* Header row */
          .styled-table thead {
            background: linear-gradient(90deg, color-mix(in oklab, var(--card), #cfe9ff 8%), color-mix(in oklab, var(--card), #eaf4ff 3%));
          }
          .dark .styled-table thead,
          [data-bs-theme="dark"] .styled-table thead {
            background: color-mix(in oklab, var(--card), #1a2330 30%);
          }

          .styled-table thead th {
            text-align: left;
            padding: 14px 18px;
            font-weight: 600;
            color: var(--accent);
            font-size: 17px;
            border-bottom: 1px solid var(--border);
          }

          /* Body rows */
          .styled-table tbody td {
            padding: 14px 18px;
            border-top: 1px solid var(--border);
            background: var(--card);
            vertical-align: middle;
            color: var(--text);
          }
          .styled-table tbody tr:nth-child(even) td {
            background: var(--row-even);
          }
          .styled-table tbody tr:hover td {
            background: var(--row-hover);
            transform: translateX(2px);
            transition: background 0.15s ease, transform 0.15s ease;
          }

          .hostel-cell { display:flex; gap:12px; align-items:center; }
          .hostel-name { font-weight:600; cursor:pointer; color: var(--accent); }
          .hostel-name:hover { text-decoration: underline; }

          .status-badge {
            padding: 6px 10px;
            border-radius: 999px;
            font-size: 13px;
            display: inline-block;
          }
          .status-badge.active {
            background: var(--badge-active-bg);
            color: var(--badge-active-text);
          }
          .status-badge.inactive {
            background: var(--badge-inactive-bg);
            color: var(--badge-inactive-text);
          }

          .owner-cell { cursor: pointer; }
          .owner-cell .text-muted { color: var(--muted) !important; }
          .owner-cell:hover { opacity: 0.95; }

          .actions-col { width: 220px; }

          /* Bootstrap buttons will adapt under data-bs-theme; ensure borders contrast in dark */
          .dark .btn-outline-danger, [data-bs-theme="dark"] .btn-outline-danger { border-color: #e57373; color: #ffb3b3; }
          .dark .btn-outline-success, [data-bs-theme="dark"] .btn-outline-success { border-color: #81c784; color: #b2f5bb; }

          /* Breadcrumb/secondary text */
          .text-muted { color: var(--muted) !important; }

          

          /* Responsive: stack into cards on small screens */


          /* ✅ Keep real table on mobile (no cards), enable horizontal scroll */
@media (max-width: 760px) {
  /* Make the container scroll horizontally */
  .table-responsive {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  /* Prevent auto “card” layout from earlier rules */
  .styled-table thead { 
    display: table-header-group !important; 
  }
  .styled-table tbody { 
    display: table-row-group !important; 
  }
  .styled-table tr { 
    display: table-row !important; 
    box-shadow: none !important;
    border-radius: 0 !important;
    margin: 0 !important;
    overflow: visible !important;
  }
  .styled-table th,
  .styled-table td { 
    display: table-cell !important; 
    padding: 10px 12px;           /* tighter spacing on mobile */
    white-space: nowrap;          /* keep columns compact */
    vertical-align: middle;
  }

  /* Give the table a min width so it can scroll on narrow screens */
  .styled-table { 
    min-width: 720px;             /* adjust if you add/remove columns */
    table-layout: auto;
  }

  /* Optional: sticky header while scrolling horizontally */
  .styled-table thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--card);      /* uses your theme vars */
  }

  /* Compact action column */
  .actions-col { 
    width: 160px; 
  }
}

        `}</style>
      </div>
    </div>
  );
}