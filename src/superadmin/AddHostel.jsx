// src/components/AddHostelSuper.jsx
import React, { useEffect, useState, useCallback, useMemo } from "react";
import axiosClient from "../Utils/axiosClient";

/**
 * AddHostelSuper (axiosClient version)
 * - Uses axiosClient for all API requests (handles token + refresh automatically)
 * - Listens for auth:login and auth:logout events
 */

function decodeJwtPayload(token) {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch (e) {
    return null;
  }
}

function useAuthLocal() {
  const getRawToken = useCallback(() => {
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
  }, []);

  const decoded = useMemo(() => {
    const token = getRawToken();
    return decodeJwtPayload(token);
  }, [getRawToken]);

  return { getRawToken, decoded };
}

export default function AddHostelSuper({ apiBase, onAdd }) {
  const BASE = apiBase || process.env.REACT_APP_API_URL || "http://localhost:8000";
  const API_URL = `${BASE}/api/v1/hostels`;

  const { getRawToken, decoded } = useAuthLocal();

  const [form, setForm] = useState({
    name: "",
    code: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    email: "",
    active: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(null);
  const [lastAuthTried, setLastAuthTried] = useState("axiosClient");
  const [tokenPresentTick, setTokenPresentTick] = useState(0);

  useEffect(() => {
    const onLogin = () => setTokenPresentTick((t) => t + 1);
    const onLogout = () => setTokenPresentTick((t) => t + 1);
    window.addEventListener("auth:login", onLogin);
    window.addEventListener("auth:logout", onLogout);
    return () => {
      window.removeEventListener("auth:login", onLogin);
      window.removeEventListener("auth:logout", onLogout);
    };
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setFieldErrors(null);
    setError("");
  }

  function resetForm() {
    setForm({
      name: "",
      code: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      phone: "",
      email: "",
      active: true,
    });
    setError("");
    setFieldErrors(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors(null);

    if (!form.name.trim() || !form.code.trim()) {
      setError("Please fill required fields: Hostel Name and Code.");
      return;
    }

    setLoading(true);
    try {
      const res = await axiosClient.post("/api/v1/hostels", {
        name: form.name.trim(),
        code: form.code.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        active: !!form.active,
      });

      if (res.status === 201) {
        if (onAdd) onAdd(res.data);
        resetForm();
        alert("Hostel added successfully!");
      } else {
        // handle error responses
        if (res.status === 401) {
          setError(res.data?.detail || "Unauthorized. Invalid authentication credentials.");
        } else if (res.status === 403) {
          setError(res.data?.detail || "Forbidden. You don't have permission to create hostels.");
        } else if (res.status === 409) {
          setError(res.data?.detail || "Hostel code already exists.");
        } else if (res.status >= 400 && res.status < 500) {
          setFieldErrors(res.data || null);
          setError(res.data?.detail || `Client error ${res.status}`);
        } else if (res.status >= 500) {
          setError("Server error. Check backend logs.");
        } else {
          setError("Unexpected response. See console for details.");
        }
      }
    } catch (err) {
      console.error("Error adding hostel:", err);
      if (err.response) {
        const { status, data } = err.response;
        if (status === 401) setError(data?.detail || "Unauthorized.");
        else if (status === 403) setError(data?.detail || "Forbidden.");
        else if (status === 409) setError(data?.detail || "Hostel code already exists.");
        else if (status >= 400 && status < 500) {
          setFieldErrors(data || null);
          setError(data?.detail || `Client error ${status}`);
        } else if (status >= 500) setError("Server error. Check backend logs.");
        else setError("Unexpected server response.");
      } else {
        setError("Network error. Unable to reach backend.");
      }
    } finally {
      setLoading(false);
    }
  }

  const token = getRawToken();
  const payload = token ? decodeJwtPayload(token) : null;
  const expDate = payload?.exp ? new Date(payload.exp * 1000).toString() : null;

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          <h4 className="page-title mb-4">Add New Hostel (Super Admin)</h4>

          <div style={{ marginBottom: 12 }}>
            <small>
              API: <code>{API_URL}</code>
            </small>
            <br />
            <small>
              Token present: <strong>{!!token ? "yes" : "no"}</strong>
            </small>
            <br />
            <small>
              Decoded role: <strong>{payload?.role || payload?.roles || "—"}</strong>
            </small>
            <br />
            <small>
              Token expires: <strong>{expDate || "—"}</strong>
            </small>
            <br />
            <small>
              Last auth tried: <strong>{lastAuthTried || "—"}</strong>
            </small>
          </div>

          <form className="card p-4 shadow-sm" onSubmit={handleSubmit} onReset={resetForm}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Hostel Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Hostel Code *</label>
                <input
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                  required
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Address</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows="3"
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">City</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">State</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Pincode</label>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Email</label>
                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  type="email"
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="col-12 mb-3">
                <label className="form-check-label me-3">
                  <input
                    name="active"
                    type="checkbox"
                    checked={form.active}
                    onChange={handleChange}
                    className="form-check-input me-2"
                    disabled={loading}
                  />{" "}
                  Active
                </label>
              </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {fieldErrors && (
              <div className="alert alert-warning">
                <strong>Validation errors:</strong>
                <ul className="mb-0">
                  {Object.entries(fieldErrors).map(([k, v]) => (
                    <li key={k}>
                      <strong>{k}:</strong>{" "}
                      {Array.isArray(v) ? v.join(", ") : String(v)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-3">
              <button type="submit" className="btn btn-primary me-2" disabled={loading}>
                {loading ? "Adding..." : "Add Hostel"}
              </button>
              <button type="reset" className="btn btn-outline-secondary" disabled={loading}>
                Reset
              </button>
            </div>
          </form>
        </div>

        <footer className="footer text-center text-sm-start d-print-none mt-5">
          <div className="container-fluid">
            <p className="text-muted mb-0">
              © {new Date().getFullYear()} Approx
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
