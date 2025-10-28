// src/page/Payment.jsx
import React, { useState, useEffect } from "react";
import { FaRupeeSign } from "react-icons/fa";
import { Link } from "react-router-dom";
import axiosClient from "../Utils/axiosClient";

function SummaryCard({ title, value, icon, gradient }) {
  return (
    <div className="col-md-6 col-sm-12 mb-3">
      <div className="card h-100 shadow-sm">
        <div className="card-body d-flex align-items-center gap-3">
          <div
            className={`icon-circle ${gradient}`}
            style={{
              width: 50,
              height: 50,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </div>
          <div>
            <p className="text-muted text-uppercase mb-1">{title}</p>
            <h4 className="mb-0 mt-1 fw-semibold">{value}</h4>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    totalEarnings: 0,
    onlineEarnings: 0,
    offlineEarnings: 0,
    approxPerRoom: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchPayments = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axiosClient.get("/api/v1/payments?tenant_id=1");
        if (!mounted) return;

        const mappedPayments = (res.data.payments || []).map((p) => ({
          member: p.tenant_name || `Tenant #${p.tenant_id}`,
          room: p.room_number || "-",
          invoice: p.invoice_id ? `INV-${p.invoice_id}` : "-",
          mode: p.payment_method || p.gateway || "Unknown",
          date: p.paid_at
            ? new Date(p.paid_at).toLocaleDateString("en-GB")
            : "-",
          rent: Number(p.amount || 0),
          status: p.status || "PENDING",
          statusClass: p.status === "PAID" ? "success" : "secondary",
          img: p.tenant_avatar || "assets/images/users/image.png",
        }));

        setPayments(mappedPayments);

        if (res.data.summary) {
          setSummary(res.data.summary);
        } else {
          const totalEarnings = mappedPayments.reduce(
            (sum, p) => sum + p.rent,
            0
          );
          setSummary({
            totalEarnings,
            onlineEarnings: mappedPayments
              .filter((p) => p.mode.toLowerCase() === "online")
              .reduce((sum, p) => sum + p.rent, 0),
            offlineEarnings: mappedPayments
              .filter((p) => p.mode.toLowerCase() === "offline")
              .reduce((sum, p) => sum + p.rent, 0),
            approxPerRoom: mappedPayments.length
              ? Math.round(totalEarnings / mappedPayments.length)
              : 0,
          });
        }
      } catch (err) {
        console.warn("Failed to fetch payments:", err?.message || err);
        setError("Failed to load payments data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPayments();
    return () => {
      mounted = false;
    };
  }, []);

  const formatCurrency = (amount) =>
    `₹ ${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          <div className="row mb-3">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Payments</h4>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item">
                    <Link to="/admin/dashboard">StayWay</Link>
                  </li>
                  <li className="breadcrumb-item active">Payments</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <SummaryCard
              title="Total Earnings"
              value={formatCurrency(summary.totalEarnings)}
              icon={<FaRupeeSign color="#fff" size={20} />}
              gradient="gradient-green"
            />
            <SummaryCard
              title="Online Earnings"
              value={formatCurrency(summary.onlineEarnings)}
              icon={<FaRupeeSign color="#fff" size={20} />}
              gradient="gradient-purple"
            />
            <SummaryCard
              title="Offline Earnings"
              value={formatCurrency(summary.offlineEarnings)}
              icon={<FaRupeeSign color="#fff" size={20} />}
              gradient="gradient-blue"
            />
            <SummaryCard
              title="Approx Per Room"
              value={formatCurrency(summary.approxPerRoom)}
              icon={<FaRupeeSign color="#fff" size={20} />}
              gradient="gradient-red"
            />
          </div>

          <div className="row justify-content-center mt-4">
            <div className="col-md-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Payments History</h4>
                </div>
                <div className="card-body pt-0">
                  {loading ? (
                    <div className="p-3 text-center text-muted">
                      Loading payments...
                    </div>
                  ) : error ? (
                    <div className="p-3 text-center text-danger">{error}</div>
                  ) : (
                    <div className="table-responsive desktop-table">
                      <table className="table mb-0">
                        <thead className="table-light text-nowrap">
                          <tr>
                            <th>Members</th>
                            <th>Room No</th>
                            <th>Invoice</th>
                            <th>Payment Mode</th>
                            <th>Date</th>
                            <th>Rent</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody className="text-nowrap">
                          {payments.map((row, idx) => (
                            <tr key={idx}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <img
                                    src={row.img}
                                    height="40"
                                    className="me-2 rounded"
                                    alt={row.member}
                                  />
                                  <div className="flex-grow-1 text-truncate">
                                    <h6 className="m-0">{row.member}</h6>
                                  </div>
                                </div>
                              </td>
                              <td>{row.room}</td>
                              <td>{row.invoice}</td>
                              <td>{row.mode}</td>
                              <td>{row.date}</td>
                              <td>{formatCurrency(row.rent)}</td>
                              <td>
                                <span
                                  className={`badge bg-${row.statusClass}-subtle text-${row.statusClass}`}
                                >
                                  {row.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                          {payments.length === 0 && (
                            <tr>
                              <td
                                colSpan="7"
                                className="text-center text-muted"
                              >
                                No records found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .icon-circle { border-radius: 12px; box-shadow: 0 8px 20px rgba(0,0,0,0.1); }
        .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
        .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
        .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
        .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
        @media (max-width: 720px) { .desktop-table { display: none; } }
      `}</style>
    </div>
  );
}
