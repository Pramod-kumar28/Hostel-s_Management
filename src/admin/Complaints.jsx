// src/Complaints.jsx
import React, { useEffect, useRef, useState } from "react";
import axiosClient from "../Utils/axiosClient";
import { FaCheckCircle, FaEdit } from "react-icons/fa";
import { Link } from "react-router-dom";

/* API endpoints */
const API = {
  LIST: "/api/v1/complaints",              
  DETAIL: (id) => `/api/v1/complaints/${id}`, 
};

const STATUS_LABEL = {
  OPEN: "Active",
  IN_PROGRESS: "Pending",
  RESOLVED: "Resolved",
  CLOSED: "Resolved",
};

const PRIORITY_LABEL = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const CATEGORY_LABEL = {
  MAINTENANCE: "Maintenance",
  ELECTRICAL: "Electrical",
  PLUMBING: "Plumbing",
  CLEANING: "Cleaning",
  SECURITY: "Security",
  OTHER: "Other",
};

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Edit modal state (only status editable)
  const [showEdit, setShowEdit] = useState(false);
  const [edit, setEdit] = useState({ id: null, status: "OPEN" });

  // Inline quick status dropdown
  const [inlineId, setInlineId] = useState(null);
  const inlineRef = useRef(null);
  useEffect(() => {
    if (inlineId && inlineRef.current) {
      try { inlineRef.current.focus(); } catch {}
    }
  }, [inlineId]);

  // Tabs
  const [activeTab, setActiveTab] = useState("All");

  // Fetch complaints
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const res = await axiosClient.get(API.LIST);
        if (!mounted) return;
        const data = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.results)
          ? res.data.results
          : [];
        setComplaints(data);
      } catch (e) {
        setErr(e?.response?.data?.detail || e?.message || "Failed to load complaints");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const labelStatus = (s) => STATUS_LABEL[s] || s || "-";
  const labelPriority = (p) => PRIORITY_LABEL[p] || p || "-";
  const labelCategory = (c) => CATEGORY_LABEL[c] || c || "-";

  // Open Edit: only status
  const openEdit = (id) => {
    const c = complaints.find((x) => x.id === id);
    if (!c) return;
    setEdit({ id, status: c.status || "OPEN" });
    setShowEdit(true);
  };

  // Save Edit (PATCH only status)
  const saveEdit = async () => {
    try {
      const payload = { status: edit.status };
      const res = await axiosClient.patch(API.DETAIL(edit.id), payload);
      const updated = res?.data || { id: edit.id, ...payload };
      setComplaints((prev) =>
        prev.map((c) => (c.id === edit.id ? { ...c, ...updated } : c))
      );
      setShowEdit(false);
    } catch (e) {
      alert(e?.response?.data?.detail || "Failed to save complaint.");
    }
  };

  // Quick inline status change
  const quickStatusChange = async (id, uiVal) => {
    const uiToApi = { Active: "OPEN", Pending: "IN_PROGRESS", Resolved: "RESOLVED" };
    const status = uiToApi[uiVal] || "OPEN";
    try {
      const res = await axiosClient.patch(API.DETAIL(id), { status });
      const updated = res?.data || { id, status };
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
      );
    } catch (e) {
      alert(e?.response?.data?.detail || "Failed to update status.");
    } finally {
      setInlineId(null);
    }
  };

  // Complete complaint
  const completeComplaint = async (row) => {
    const id = row?.id;
    if (!id) return;
    const payload = {
      status: "RESOLVED",
      assigned_to: row.assigned_to ?? null,
      resolution_notes: row.resolution_notes ?? "",
    };
    try {
      const res = await axiosClient.patch(API.DETAIL(id), payload);
      const updated = res?.data || { ...row, ...payload };
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
      );
      setShowEdit(false);
    } catch (e) {
      alert(e?.response?.data?.detail || "Failed to mark complaint complete.");
    }
  };

  // Tabs & filtering
  const tabs = ["All", "Active", "Pending", "Resolved"];
  const filtered = complaints.filter((c) => {
    if (activeTab === "All") return true;
    return labelStatus(c.status) === activeTab;
  });

  // Styles
  const css = `
    .tableWrap { overflow-x:auto; }
    table { width:100%; border-collapse: collapse; font-size:14px; }
    thead th { text-align:left; padding:12px 16px; background:#f9fafb; border-bottom:1px solid #e5e7eb; }
    tbody td { padding:12px 16px; border-bottom:1px solid #f3f4f6; vertical-align: middle; }
    tbody tr:hover td { background: rgba(0,0,0,0.02); }
    .btn { display:inline-flex; align-items:center; gap:6px; height:36px; padding:6px 10px; border-radius:6px; font-size:13px; background:transparent; cursor:pointer; }
    .btn-outline { border:1px solid rgba(0,0,0,0.15); }
    .btn-primary { background:#2563eb; color:#fff; border:1px solid #1d4ed8; }
    .btn-soft { border:1px solid rgba(59,130,246,0.25); }
    .btn-icon { width:36px; height:36px; padding:6px; justify-content:center; }
    .tabs { display:flex; gap:8px; margin-bottom:12px; }
    .tabs .btn { height:32px; }
    .tabs .active { background:#2563eb; color:#fff; border-color:#1d4ed8; }
    .modal { position:fixed; inset:0; background:rgba(2,6,23,0.6); display:grid; place-items:center; z-index:1200; padding:16px; }
    .card { width:640px; max-width:96%; border-radius:12px; background:#fff; color:#111827; overflow:hidden; box-shadow:0 24px 60px rgba(2,6,23,0.35); }
    .cardHead, .cardFoot { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; background:#f8fafc; border-bottom:1px solid #e5e7eb; }
    .cardFoot { border-top:1px solid #e5e7eb; border-bottom:0; }
    .cardBody { padding:12px 16px; display:grid; gap:10px; max-height:min(86vh, 760px); overflow:auto; }
    .row2 { display:grid; grid-template-columns: 1fr 1fr; gap:8px; }
    @media (max-width:720px){ .row2{ grid-template-columns:1fr; } .card{ width:100%; max-width:100%; border-radius:16px 16px 0 0; } }
  `;

  return (
    <div className="page-wrapper">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="page-content">
        <div className="container" style={{ paddingTop: 8 }}>
          {/* Breadcrumb */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Complaints</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item">
                      <Link to="/admin/dashboard">stayway</Link>
                    </li>
                    <li className="breadcrumb-item active">Complaints</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            {tabs.map((t) => (
              <button
                key={t}
                className={`btn btn-soft ${activeTab === t ? "active" : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Loader / Error */}
          {loading && (
            <div className="card" style={{ padding: 16, marginBottom: 12 }}>
              Loading complaints…
            </div>
          )}
          {err && <div className="alert alert-warning">{err}</div>}

          {/* Table */}
          {!loading && (
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 90 }}>ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th style={{ width: 110 }}>Priority</th>
                    <th style={{ width: 120 }}>Status</th>
                    <th style={{ width: 140 }}>Created</th>
                    <th style={{ width: 220, textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                        No complaints found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id}>
                        <td>{c.id}</td>
                        <td title={c.description || ""}>{c.title}</td>
                        <td>{labelCategory(c.category)}</td>
                        <td>{labelPriority(c.priority)}</td>
                        <td>
                          {inlineId === c.id ? (
                            <select
                              ref={inlineRef}
                              defaultValue={STATUS_LABEL[c.status] || "Active"}
                              onBlur={() => setInlineId(null)}
                              onChange={(e) => quickStatusChange(c.id, e.target.value)}
                              className="form-select form-select-sm"
                              style={{ width: 140 }}
                            >
                              <option>Active</option>
                              <option>Pending</option>
                              <option>Resolved</option>
                            </select>
                          ) : (
                            <span>{labelStatus(c.status)}</span>
                          )}
                        </td>
                        <td>
                          {c.created_at
                            ? new Date(c.created_at).toLocaleDateString()
                            : "-"}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
                            <button
                              className="btn btn-outline btn-icon"
                              title="Edit complaint"
                              onClick={() => openEdit(c.id)}
                            >
                              <FaEdit />
                            </button>
                            <button
                              className="btn btn-outline btn-icon"
                              title="Mark complete"
                              onClick={() => completeComplaint(c)}
                              disabled={STATUS_LABEL[c.status] === "Resolved"}
                            >
                              <FaCheckCircle />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Edit Modal */}
          {showEdit && (
            <div
              className="modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="editComplaint"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setShowEdit(false);
              }}
            >
              <div className="card" onMouseDown={(e) => e.stopPropagation()}>
                <div className="cardHead">
                  <h5 id="editComplaint" style={{ margin: 0 }}>
                    Edit Complaint #{edit.id}
                  </h5>
                  <button className="btn btn-outline" onClick={() => setShowEdit(false)}>
                    Close
                  </button>
                </div>

                {/* Only Status Editable */}
                <div className="cardBody">
                  <label htmlFor="statusSelect">Status</label>
                  <select
                    id="statusSelect"
                    className="form-select"
                    value={edit.status}
                    onChange={(e) => setEdit((s) => ({ ...s, status: e.target.value }))}
                  >
                    <option value="OPEN">Active</option>
                    <option value="IN_PROGRESS">Pending</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>

                <div className="cardFoot">
                  <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                    <button className="btn btn-outline" onClick={() => setShowEdit(false)}>
                      Cancel
                    </button>
                    <button className="btn btn-primary" onClick={saveEdit}>
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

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
  );
}
