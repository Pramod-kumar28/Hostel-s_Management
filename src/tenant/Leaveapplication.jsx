// LeaveApplication.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../Utils/axiosClient";

/*
 Backend expects:
 {
   start_date: "YYYY-MM-DD",
   end_date: "YYYY-MM-DD",
   reason: "string"
 }
 Tenant identification is done by the backend (auth/cookie/token). The frontend will not send tenantName/roomNo.
*/

const ADMIN_ENDPOINT = process.env.REACT_APP_LEAVE_API || "/api/v1/leaves";
const STORAGE_KEY = "leave_applications_v1";
const NETWORK_TIMEOUT_MS = 10000; // 10 seconds

const defaultForm = {
  fromDate: "",
  toDate: "",
  reason: "",
};

const LeaveApplication = ({ adminEndpoint = ADMIN_ENDPOINT }) => {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState({ ...defaultForm });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // load local cache
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setApplications(JSON.parse(raw));
    } catch (e) {
      console.debug("Failed to read applications from localStorage", e);
    }
  }, []);

  // persist local cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    } catch (e) {
      console.debug("Failed to persist applications to localStorage", e);
    }
  }, [applications]);

  // fetch list from server and resolve tenant names if needed
  const fetchServerList = async () => {
    try {
      const res = await axiosClient.get(adminEndpoint, { timeout: NETWORK_TIMEOUT_MS });
      const serverArray = Array.isArray(res?.data) ? res.data : [];

      // normalize records
      const normalized = serverArray.map((s) => {
        const tenantId =
          s.tenantId ||
          s.tenant_id ||
          (s.tenant && (s.tenant.id || s.tenant._id)) ||
          null;
        const tenantName =
          s.tenantName ||
          s.tenant_name ||
          s.name ||
          (s.tenant && (s.tenant.name || s.tenant.full_name)) ||
          "";
        return {
          raw: s,
          serverId: s.id || s._id || null,
          tenantId,
          tenantName: tenantName || "",
          fromDate: s.start_date || s.fromDate || s.startDate || "",
          toDate: s.end_date || s.toDate || s.endDate || "",
          reason: s.reason || s.description || "",
          createdAt: s.createdAt || s.created_at || null,
          syncStatus: "synced",
        };
      });

      // find tenant ids that need names
      const idsToFetch = Array.from(
        new Set(
          normalized
            .filter((n) => (!n.tenantName || n.tenantName.trim() === "") && n.tenantId)
            .map((n) => String(n.tenantId))
        )
      );

      if (idsToFetch.length > 0) {
        const fetches = idsToFetch.map((id) =>
          axiosClient
            .get(`/api/v1/tenants/${encodeURIComponent(id)}`, { timeout: NETWORK_TIMEOUT_MS })
            .then((r) => ({ id, ok: true, data: r?.data }))
            .catch((e) => ({ id, ok: false, error: e?.response?.data || e.message || e }))
        );

        const settled = await Promise.allSettled(fetches);
        const idNameMap = {};
        for (const p of settled) {
          if (p.status === "fulfilled") {
            const result = p.value;
            if (result?.ok && result.data) {
              const d = result.data;
              const name = d.name || d.full_name || d.tenantName || d.username || "";
              idNameMap[String(result.id)] = name;
            } else {
              idNameMap[String(result.id)] = "";
              console.debug("Tenant fetch failed for id", result.id, result.error || "unknown");
            }
          } else {
            console.debug("Unexpected tenant fetch promise rejection:", p.reason);
          }
        }

        const withNames = normalized.map((n) => {
          if ((!n.tenantName || n.tenantName.trim() === "") && n.tenantId) {
            const resolved = idNameMap[String(n.tenantId)] || "";
            return { ...n, tenantName: resolved || n.tenantName || "" };
          }
          return n;
        });

        setApplications((local) => {
          const localUnsynced = local.filter((l) => l.clientId && l.syncStatus !== "synced");
          return [...withNames.map((w) => ({ ...w })), ...localUnsynced];
        });
      } else {
        setApplications((local) => {
          const localUnsynced = local.filter((l) => l.clientId && l.syncStatus !== "synced");
          return [...normalized.map((n) => ({ ...n })), ...localUnsynced];
        });
      }
    } catch (err) {
      console.debug("Failed to fetch leave list from server:", err?.response?.data || err.message || err);
      setMessage({ type: "error", text: "Failed to load leave list from server." });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  useEffect(() => {
    fetchServerList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminEndpoint]);

  const resetMessage = (delay = 3500) => setTimeout(() => setMessage(null), delay);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = (f) => {
    if (!f.fromDate || !f.toDate || !f.reason) {
      return { ok: false, text: "Please fill From Date, To Date and Reason." };
    }
    if (f.fromDate > f.toDate) {
      return { ok: false, text: "From date cannot be after To date." };
    }
    return { ok: true };
  };

  const sendToServer = async (app) => {
    setApplications((prev) =>
      prev.map((a) => (a.clientId === app.clientId ? { ...a, syncStatus: "sending", errorMessage: null } : a))
    );

    // payload does NOT include tenantName/roomNo — backend should infer tenant from auth/session
    const payload = {
      start_date: app.fromDate,
      end_date: app.toDate,
      reason: app.reason,
      clientId: app.clientId,
    };

    console.debug("LeaveApplication: sending payload ->", payload);

    try {
      const resp = await axiosClient.post(adminEndpoint, payload, { timeout: NETWORK_TIMEOUT_MS });
      const data = resp?.data || null;

      setApplications((prev) =>
        prev.map((a) =>
          a.clientId === app.clientId
            ? {
                ...a,
                syncStatus: "synced",
                serverId: data?.id || data?._id || a.serverId || null,
                errorMessage: null,
              }
            : a
        )
      );

      if (mountedRef.current) fetchServerList();

      return { ok: true, data };
    } catch (err) {
      const errText =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (err?.response && `Server responded ${err.response.status}`) ||
        err.message ||
        "Network error";

      setApplications((prev) =>
        prev.map((a) =>
          a.clientId === app.clientId ? { ...a, syncStatus: "failed", errorMessage: errText } : a
        )
      );

      console.debug("LeaveApplication: send error ->", {
        payload,
        error: errText,
        response: err?.response?.data || err?.response || null,
      });

      return { ok: false, error: errText };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const check = validateForm(form);
    if (!check.ok) {
      setMessage({ type: "error", text: check.text });
      resetMessage();
      return;
    }

    const clientId = `c_${Date.now()}`;
    const newApp = {
      clientId,
      id: clientId,
      fromDate: form.fromDate,
      toDate: form.toDate,
      reason: form.reason,
      syncStatus: "sending",
      createdAt: new Date().toISOString(),
    };

    setApplications((prev) => [newApp, ...prev]);
    setForm({ ...defaultForm });
    setMessage({ type: "success", text: "Submitted locally and sending to admin..." });
    resetMessage();

    setLoading(true);
    try {
      const result = await sendToServer(newApp);
      if (result.ok) setMessage({ type: "success", text: "Application sent to admin successfully." });
      else setMessage({ type: "error", text: `Failed to send: ${result.error}` });
    } catch (err) {
      setMessage({ type: "error", text: "Unexpected error while sending." });
    } finally {
      setLoading(false);
      resetMessage();
    }
  };

  const handleRetry = async (clientId) => {
    const app = applications.find((a) => a.clientId === clientId);
    if (!app) return;
    setMessage({ type: "info", text: "Retrying..." });
    resetMessage();
    const res = await sendToServer(app);
    if (res.ok) setMessage({ type: "success", text: "Retried successfully." });
    else setMessage({ type: "error", text: `Retry failed: ${res.error}` });
    resetMessage();
  };

  const handleRemove = (clientId) => {
    setApplications((prev) => prev.filter((a) => a.clientId !== clientId));
    setMessage({ type: "info", text: "Application removed from local list." });
    resetMessage();
  };

  return (
    <div className="page-wrapper">
      <div className="page-content container-fluid">
        <div className="row">
          <div className="col-sm-12">
            <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
              <h4 className="page-title">Leave Application</h4>
              <div>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item">
                    <Link to="/tenant/dashboard">stayway</Link>
                  </li>
                  <li className="breadcrumb-item active">Leave-application</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-center">
          <div className="col-md-8">
            {/* Title */}
            <div className="text-center mb-4">
              <h4 className="page-title">Tenant Leave Applications</h4>
            </div>

            {/* Message */}
            {message && (
              <div className={`alert ${message.type === "error" ? "alert-danger" : "alert-success"} py-2`}>
                {message.text}
              </div>
            )}

            {/* Form Card (removed tenantName & roomNo inputs) */}
            <div className="card shadow-sm mb-4">
              <div className="card-header text-center">
                <h5 className="mb-0">Apply for Leave</h5>
              </div>

              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">From Date</label>
                      <input
                        type="date"
                        className="form-control"
                        name="fromDate"
                        value={form.fromDate}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">To Date</label>
                      <input
                        type="date"
                        className="form-control"
                        name="toDate"
                        value={form.toDate}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Reason</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="text-center">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? "Sending..." : "Submit Application"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Applications list: removed Room, Sync and Status columns */}
            <div className="card shadow-sm">
              <div className="card-header d-flex justify-content-between">
                <h5 className="mb-0">Submitted Applications</h5>
                <small className="text-muted">{applications.length} records</small>
              </div>

              <div className="card-body">
                {applications.length === 0 ? (
                  <p className="text-center text-muted py-4">No leave applications yet.</p>
                ) : (
                  <>
                    {/* Desktop/table view (md+) */}
                    <div className="table-responsive d-none d-md-block">
                      <table className="table table-hover">
                        <thead className="table-light">
                          <tr>
                            <th>Tenant</th>
                            <th>From</th>
                            <th>To</th>
                            <th>Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {applications.map((app) => (
                            <tr key={app.clientId || app.serverId || JSON.stringify(app).slice(0, 24)}>
                              <td>{app.tenantName || "—"}</td>
                              <td>{app.fromDate}</td>
                              <td>{app.toDate}</td>
                              <td style={{ maxWidth: 260, whiteSpace: "pre-wrap" }}>
                                {app.reason}
                                {app.errorMessage && <div className="small text-muted mt-1">{app.errorMessage}</div>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile/card view (sm) */}
                    <div className="d-block d-md-none">
                      {applications.map((app) => (
                        <div className="card mb-3" key={`card_${app.clientId || app.serverId || JSON.stringify(app).slice(0, 24)}`}>
                          <div className="card-body">
                            <div className="d-flex justify-content-between mb-2">
                              <div>
                                <strong>{app.tenantName || "Tenant"}</strong>
                                <div className="small text-muted">{formatDate(app.createdAt) !== "-" ? formatDate(app.createdAt) : ""}</div>
                              </div>
                            </div>

                            <div className="small mb-2">
                              <strong>From:</strong> {app.fromDate} <strong className="ms-3">To:</strong> {app.toDate}
                            </div>

                            <div className="mb-2" style={{ whiteSpace: "pre-wrap" }}>
                              <strong>Reason:</strong> {app.reason}
                              {app.errorMessage && <div className="small text-muted mt-1">{app.errorMessage}</div>}
                            </div>

                            <div className="d-flex gap-2">
                              {/* show retry/remove if failed */}
                              {app.syncStatus === "failed" && (
                                <>
                                  <button className="btn btn-sm btn-outline-primary" onClick={() => handleRetry(app.clientId)}>
                                    Retry
                                  </button>
                                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleRemove(app.clientId)}>
                                    Remove
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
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
    </div>
  );
};

// small date formatter used above in mobile cards
function formatDate(val) {
  try {
    if (!val) return "-";
    return new Date(val).toLocaleDateString();
  } catch {
    return String(val);
  }
}

export default LeaveApplication;