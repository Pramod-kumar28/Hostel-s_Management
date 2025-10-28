// src/page/Complaints.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../Utils/axiosClient"; // use your centralized axios client

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  const API_URL = "/api/v1/complaints/";

  useEffect(() => {
    mountedRef.current = true;
    fetchComplaints();

    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchComplaints() {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get(API_URL);
      const payload = res?.data;
      const data = Array.isArray(payload) ? payload : payload?.data ?? payload ?? [];
      if (mountedRef.current) setComplaints(data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      const serverMsg = err?.response?.data?.message ?? err?.response?.data ?? err?.message;
      const details = typeof serverMsg === "string" ? serverMsg : JSON.stringify(serverMsg);
      if (mountedRef.current) setError(details);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }

  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid" style={{ paddingTop: 10 }}>
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <div>
              <h4 style={{ margin: 0 }}>Complaints</h4>
              <small style={{ color: "#6b7280" }}>Read-only — SuperAdmin view</small>
            </div>

            <ol className="breadcrumb mb-0" style={{ margin: 0 }}>
              <li className="breadcrumb-item">
                <Link to="/superadmin/dashboard">StayWay</Link>
              </li>
              <li className="breadcrumb-item active">Complaints</li>
            </ol>
          </div>

          {/* Error / Loading */}
          {loading && !complaints.length && (
            <p style={{ textAlign: "center", padding: 20 }}>Loading complaints...</p>
          )}

          {error && (
            <div style={{ color: "#dc3545", marginBottom: 12, wordBreak: "break-word" }}>
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Table */}
          <div
            style={{
              background: "#fff",
              borderRadius: 8,
              padding: 12,
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <h5 style={{ margin: 0 }}>All Complaints ({complaints.length})</h5>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table
                className="table table-bordered table-striped"
                style={{ width: "100%", minWidth: 1100 }}
              >
                <thead style={{ background: "#f8fafc" }}>
                  <tr>
                    <th>ID</th>
                    <th>Hostel ID</th>
                    <th>Tenant ID</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    {/* <th>Assigned To</th>
                    <th>Resolution Notes</th>
                    <th>Resolved At</th>
                    <th>Created At</th>
                    <th>Updated At</th> */}
                  </tr>
                </thead>
                <tbody>
                  {complaints.length === 0 ? (
                    <tr>
                      <td colSpan={13} style={{ textAlign: "center", padding: 20 }}>
                        No complaints found
                      </td>
                    </tr>
                  ) : (
                    complaints.map((c) => (
                      <tr key={String(c.id) + (c.updated_at ?? "")}>
                        <td>{c.id ?? "—"}</td>
                        <td>{c.hostel_id ?? c.hostelId ?? "—"}</td>
                        <td>{c.tenant_id ?? c.tenantId ?? "—"}</td>
                        <td
                          style={{
                            maxWidth: 220,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {c.title ?? "—"}
                        </td>
                        <td
                          style={{
                            maxWidth: 420,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {c.description ?? "—"}
                        </td>
                        <td>{c.category ?? "—"}</td>
                        <td>{c.priority ?? "—"}</td>
                        <td>{c.status ?? "—"}</td>
                        <td>{c.assigned_to ?? c.assignedTo ?? "—"}</td>
                        <td
                          style={{
                            maxWidth: 300,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {c.resolution_notes ?? c.resolutionNotes ?? "—"}
                        </td>
                        <td>{formatDate(c.resolved_at ?? c.resolvedAt)}</td>
                        <td>{formatDate(c.created_at ?? c.createdAt)}</td>
                        <td>{formatDate(c.updated_at ?? c.updatedAt)}</td>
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
        </div>
      </div>
    </div>
  );
}
