// src/pages/Payment.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../Utils/axiosClient";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:8000").replace(/\/$/, "");

// ✅ tenant profile endpoint (replace "1" with dynamic ID if needed later)
const TENANT_PROFILE_URL = `${API_BASE}/api/v1/tenants/1`;

// demo fallback
const initialTenant = {
  id: 1,
  user_id: 3,
  name: "Demo Tenant",
  hostel_id: 1,
  hostel: "Hostel #1",
  room: "N/A",
  contact: "+919876543213",
  joinDate: "2025-01-01",
  dueDate: "N/A",
  invoiceBase: "INV-0001",
  payments: [],
};

export default function Payment() {
  const navigate = useNavigate();

  const [tenant, setTenant] = useState(initialTenant);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [payForm, setPayForm] = useState({
    amount: "",
    date: new Date().toISOString().slice(0, 16),
    note: "Rent",
  });
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);

  const formatINR = (v) =>
    Number(v || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  const totals = useMemo(() => {
    const payments = tenant.payments || [];
    const total = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const paid = payments
      .filter((p) => String(p.status || "").toLowerCase() === "paid")
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    return { total, paid };
  }, [tenant]);

  const mapPayment = (p) => ({
    id: p.id ?? Date.now(),
    date: ((p.paid_at ?? p.updated_at ?? p.created_at ?? p.date ?? "") + "")
      .toString()
      .replace?.("T", " ")
      .slice(0, 16),
    amount: Number(p.amount) || 0,
    status: (p.status || "PENDING").toUpperCase(),
    note: p.receipt_number || p.note || "Rent",
  });

  // ✅ Fetch tenant profile from /api/v1/tenants/1
  useEffect(() => {
    async function fetchTenantAndPayments() {
      setLoading(true);
      try {
        const profileResp = await axiosClient.get(TENANT_PROFILE_URL, { validateStatus: (s) => s < 500 });

        if (profileResp.status === 200 && profileResp.data) {
          const data = profileResp.data;
          const normalized = {
            id: data.id ?? initialTenant.id,
            user_id: data.user_id ?? initialTenant.user_id,
            name: data.full_name ?? data.name ?? initialTenant.name,
            contact:
              data.guardian_phone ??
              data.emergency_contact ??
              data.guardian_email ??
              data.email ??
              initialTenant.contact,
            hostel_id: data.hostel_id ?? initialTenant.hostel_id,
            hostel: `Hostel #${data.hostel_id ?? 1}`,
            room: data.current_bed_id ? `Bed ${data.current_bed_id}` : "N/A",
            joinDate: data.check_in_date ?? data.created_at?.slice?.(0, 10) ?? initialTenant.joinDate,
            dueDate: data.check_out_date ?? initialTenant.dueDate,
            invoiceBase: `INV-${String(data.id ?? 1).padStart(4, "0")}`,
          };
          setTenant((prev) => ({ ...prev, ...normalized }));
          setBanner("");

          // Fetch payments for this tenant
          await fetchPayments(normalized.id);
        } else if (profileResp.status === 401) {
          setUnauthenticated(true);
          setBanner("⚠ Unauthorized (401) — please login.");
        } else {
          setBanner(`⚠ Failed to load tenant profile (${profileResp.status}).`);
          setTenant(initialTenant);
        }
      } catch (err) {
        console.error("fetchTenantAndPayments error:", err?.message ?? err);
        setTenant(initialTenant);
        setBanner("⚠ Backend not reachable — showing demo data.");
      } finally {
        setLoading(false);
      }
    }

    async function fetchPayments(tenantId) {
      try {
        const resp = await axiosClient.get(`${API_BASE}/api/v1/payments`, {
          params: { tenant_id: tenantId },
          validateStatus: (s) => s < 500,
        });

        if (resp.status === 200 && resp.data) {
          const arr = Array.isArray(resp.data) ? resp.data : resp.data.data ?? resp.data.payments ?? [];
          setTenant((prev) => ({ ...prev, payments: arr.map(mapPayment) }));
        } else if (resp.status === 403) {
          setBanner("⚠ Forbidden (403) — cannot fetch payments.");
        } else if (resp.status === 401) {
          setUnauthenticated(true);
          setBanner("⚠ Unauthorized — please login.");
        }
      } catch (err) {
        console.warn("fetchPayments error:", err?.message ?? err);
        setBanner("⚠ Payment fetch failed — showing demo.");
      }
    }

    fetchTenantAndPayments();
  }, []);

  function openPay() {
    setPayForm({
      amount: "",
      date: new Date().toISOString().slice(0, 16),
      note: "Rent",
    });
    setIsPayOpen(true);
  }

  async function handleRazorpayPayment() {
    if (!payForm.amount || Number(payForm.amount) <= 0) {
      alert("Enter a valid amount");
      return;
    }

    if (!window.Razorpay) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
      script.onload = () => openRazorpay();
      script.onerror = () => alert("Failed to load Razorpay SDK");
    } else {
      openRazorpay();
    }
  }

  function openRazorpay() {
    const options = {
      key: "rzp_test_jUuqoNowtoLjk6",
      amount: Math.round(Number(payForm.amount) * 100),
      currency: "INR",
      name: tenant.hostel || "Hostel",
      description: payForm.note || "Rent Payment",
      handler: async function (response) {
        alert("✅ Payment Successful\nPayment ID: " + response.razorpay_payment_id);
        setIsPayOpen(false);

        const optimistic = {
          id: Date.now(),
          date: payForm.date.replace("T", " "),
          amount: Number(payForm.amount),
          status: "PAID",
          note: payForm.note || "Rent",
          transaction_id: response.razorpay_payment_id,
        };
        setTenant((prev) => ({ ...prev, payments: [optimistic, ...(prev.payments || [])] }));

        if (unauthenticated) {
          setBanner("⚠ You must login to persist payments to backend.");
          return;
        }

        const nowIso = new Date().toISOString();
        const payload = {
          created_at: nowIso,
          updated_at: nowIso,
          id: 0,
          invoice_id: tenant.invoiceBase ?? 0,
          hostel_id: tenant.hostel_id ?? 0,
          tenant_id: tenant.id ?? 0,
          amount: String(payForm.amount),
          status: "PENDING",
          gateway: "razorpay",
          transaction_id: response.razorpay_payment_id,
          receipt_url: "",
          receipt_number: (tenant.invoiceBase ?? "INV") + "-" + Date.now().toString().slice(-6),
          payment_method: "online",
          paid_at: nowIso.slice(0, 10),
        };

        try {
          const createResp = await axiosClient.post(`${API_BASE}/api/v1/payments`, payload, {
            validateStatus: (s) => s < 500,
          });

          if (createResp.status >= 200 && createResp.status < 300 && createResp.data) {
            const savedId = createResp.data?.id ?? (Array.isArray(createResp.data) && createResp.data[0]?.id) ?? null;
            if (savedId) {
              const confirmUrl = `${API_BASE}/api/v1/payments/${savedId}/confirm?transaction_id=${encodeURIComponent(
                response.razorpay_payment_id
              )}`;
              await axiosClient.post(confirmUrl, null, { validateStatus: (s) => s < 500 });
              setBanner("✅ Payment confirmed on backend.");
            } else {
              setBanner("⚠ Payment created but backend did not return id.");
            }
          } else {
            setBanner("⚠ Payment creation failed.");
          }
        } catch (err) {
          console.error("Payment save error:", err?.message ?? err);
          setBanner("⚠ Payment not saved — backend offline.");
        }
      },
      prefill: { name: tenant.name, email: tenant.contact, contact: tenant.contact || "9999999999" },
      theme: { color: "#3399cc" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  }

  return (
    <div className="page-wrapper bg-light">
      <div className="page-content">
        <div className="container-fluid">
          {banner && (
            <div className={`alert ${banner.startsWith("⚠") ? "alert-warning" : "alert-info"} text-center`}>
              {banner}
              {unauthenticated && (
                <div className="mt-2">
                  <button className="btn btn-primary btn-sm" onClick={() => navigate("/login")}>
                    Login
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center ">
                <h4 className="page-title">Payment</h4>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item">
                    <Link to="/tenant/dashboard">stayway</Link>
                  </li>
                  <li className="breadcrumb-item active">Payment</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Tenant Card */}
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden hover-card mt-3">
            <div className="card-body d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center bg-gradient bg-light">
              <div className="me-md-4 w-100">
                <h2 className="fw-bold mb-1 text-primary">{tenant.name}</h2>
                <div className="text-muted small mb-1">{tenant.hostel} • Room {tenant.room}</div>
                <div className="text-muted small mb-2">Contact: {tenant.contact}</div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="badge bg-info text-dark px-3 py-2 rounded-pill shadow-sm">
                    Joined: {tenant.joinDate}
                  </span>
                  <span className="badge bg-warning text-dark px-3 py-2 rounded-pill shadow-sm">
                    Due Date: {tenant.dueDate}
                  </span>
                </div>
              </div>

              <div className="text-md-end mt-3 mt-md-0" style={{ minWidth: 180 }}>
                <div className="text-muted small">Total Paid</div>
                <h3 className="mt-1 mb-2 text-success fw-bold">{formatINR(totals.paid)}</h3>
                <button onClick={openPay} className="btn rounded-pill btn-outline-success shadow-sm w-100">
                  Make Rent Payment
                </button>
              </div>
            </div>
          </div>

          {/* Payment history */}
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden hover-card mt-4">
            <div className="card-header bg-primary-subtle">
              <h5 className="mb-0 text-primary">Payment History</h5>
            </div>
            <div className="card-body bg-light-subtle">
              {loading ? (
                <div className="text-muted">Loading...</div>
              ) : (tenant.payments || []).length === 0 ? (
                <div className="text-muted">No payment records yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 table-bordered rounded-3">
                    <thead className="table-light text-nowrap">
                      <tr>
                        <th>Date</th>
                        <th>Note</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-nowrap">
                      {(tenant.payments || []).map((p) => (
                        <tr key={p.id}>
                          <td>{p.date}</td>
                          <td>{p.note}</td>
                          <td className="fw-semibold">{formatINR(p.amount)}</td>
                          <td>
                            <span
                              className={`badge px-3 py-2 rounded-pill shadow-sm ${
                                String(p.status).toLowerCase() === "paid"
                                  ? "bg-success text-white"
                                  : "bg-secondary text-white"
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {isPayOpen && (
            <div
              className="modal-backdrop"
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1050,
              }}
              onClick={() => setIsPayOpen(false)}
            >
              <div
                className="card border-0 shadow-lg rounded-4 hover-card"
                style={{ width: 720, maxWidth: "95%" }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="card-header bg-success text-white d-flex justify-content-between align-items-center rounded-top-4">
                  <h5 className="mb-0">Make Rent Payment</h5>
                  <button className="btn-close btn-close-white" onClick={() => setIsPayOpen(false)} />
                </div>
                <div className="card-body bg-light-subtle">
                  <form onSubmit={(e) => e.preventDefault()}>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Amount (₹)</label>
                        <input
                          type="number"
                          min="1"
                          value={payForm.amount}
                          onChange={(e) => setPayForm((f) => ({ ...f, amount: e.target.value }))}
                          className="form-control"
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label">Date & Time</label>
                        <input
                          type="datetime-local"
                          value={payForm.date}
                          onChange={(e) => setPayForm((f) => ({ ...f, date: e.target.value }))}
                          className="form-control"
                        />
                      </div>
                      <div className="col-12 mb-3">
                        <label className="form-label">Note</label>
                        <input
                          value={payForm.note}
                          onChange={(e) => setPayForm((f) => ({ ...f, note: e.target.value }))}
                          className="form-control"
                        />
                      </div>
                    </div>
                    <div className="text-end">
                      <button
                        type="button"
                        className="btn btn-light me-2 shadow-sm"
                        onClick={() => setIsPayOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-success shadow-sm"
                        onClick={handleRazorpayPayment}
                      >
                        Pay with Razorpay
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          <style>{`.hover-card { transition: all 0.2s ease-in-out; } .hover-card:hover { transform: scale(1.02); }`}</style>
        </div>
      </div>
    </div>
  );
}