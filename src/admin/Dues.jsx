

// src/Dues.jsx
import React, { useEffect, useMemo, useState } from "react";
import { FaRupeeSign } from "react-icons/fa";
import { Link } from "react-router-dom";
import axios from "axios";

const API_BASE = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

// fallback data
const FALLBACK_USERS = [
  { id: 1, name: "Unity Pugh", mobile: "+1 234 567 890", roomNo: "101", amount: 15000, paidDate: "2024-08-22", active: true },
  { id: 2, name: "Scott Holland", mobile: "+1 234 567 891", roomNo: "102", amount: 12000, paidDate: "2024-08-20", active: true },
  { id: 3, name: "Karen Savage", mobile: "+1 234 567 892", roomNo: "103", amount: 10000, paidDate: "2024-08-15", active: true },
  { id: 4, name: "Steven Sharp", mobile: "+1 234 567 893", roomNo: "104", amount: 8000, paidDate: "2024-08-08", active: false },
];

export default function Dues() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const emptyForm = { id: null, name: "", mobile: "", roomNo: "", amount: "", paidDate: "", active: true };
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  // fetch dues
  useEffect(() => {
    let mounted = true;
    const fetchDues = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `${API_BASE || ""}/api/dues`;
        const res = await axios.get(url);
        if (!mounted) return;
        if (res && Array.isArray(res.data)) {
          const normalized = res.data.map(r => ({
            ...r,
            amount: Number(r.amount || 0),
            paidDate: r.paidDate ? String(r.paidDate).slice(0, 10) : "",
            active: !!r.active,
          }));
          setUsers(normalized);
        } else {
          setUsers(FALLBACK_USERS);
          setError("Unexpected server response — using fallback data.");
        }
      } catch (err) {
        console.warn("Failed to fetch dues:", err?.message || err);
        setUsers(FALLBACK_USERS);
        setError("Failed to load dues from server; using fallback data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchDues();
    return () => { mounted = false; };
  }, []);

  // totals
  const totals = useMemo(() => {
    const total = users.reduce((s, u) => s + Number(u.amount || 0), 0);
    const received = users.filter(u => u.active).reduce((s, u) => s + Number(u.amount || 0), 0);
    const remaining = total - received;
    return { total, received, remaining };
  }, [users]);

  const currency = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n || 0));
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const formatDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "";

  const renderStatusBadge = (active) =>
    active ? <span className="badge rounded text-success bg-success-subtle">Active</span>
           : <span className="badge rounded text-secondary bg-secondary-subtle">Inactive</span>;

  // modal handlers
  const openAdd = () => {
    setForm({ ...emptyForm, paidDate: todayISO(), active: true });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setForm(emptyForm), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name?.trim();
    const mobile = form.mobile?.trim();
    const roomNo = form.roomNo?.trim();
    const amountNum = Number(form.amount);

    if (!name) return alert("Please enter name");
    if (!mobile) return alert("Please enter mobile number");
    if (!roomNo) return alert("Please enter room number");
    if (!form.paidDate) return alert("Please select a paid date");
    if (!Number.isFinite(amountNum) || amountNum < 0) return alert("Please enter a valid amount");

    const payload = { name, mobile, roomNo, amount: amountNum, paidDate: form.paidDate, active: !!form.active };

    setSubmitting(true);
    try {
      const url = `${API_BASE || ""}/api/dues`;
      const res = await axios.post(url, payload);
      if (res && res.data) {
        // normalize server-returned object
        const obj = {
          ...res.data,
          amount: Number(res.data.amount || 0),
          paidDate: res.data.paidDate ? String(res.data.paidDate).slice(0, 10) : "",
          active: !!res.data.active,
        };
        setUsers(prev => [obj, ...prev]);
      } else {
        setUsers(prev => [{ ...payload, id: Date.now() }, ...prev]);
      }
      closeModal();
    } catch (err) {
      console.error("Failed to add due:", err);
      alert("Failed to add due. See console for details.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="page-content">
          <div className="container-fluid">
            <div className="card"><div className="card-body text-center py-5">Loading dues...</div></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* Title */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Transactions</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item"><Link to="/admin/dashboard">stayway</Link></li>
                    <li className="breadcrumb-item active">Dues</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Cards */}
          <div className="row">
            <div className="col-md-4 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-purple"><FaRupeeSign size={18} color="#fff" /></div>
                  <div>
                    <p className="mb-1 text-uppercase">Total Amount</p>
                    <h4 className="mb-0 mt-1 fw-medium">{currency(totals.total)}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-green"><FaRupeeSign size={18} color="#fff" /></div>
                  <div>
                    <p className="mb-1 text-uppercase">Amount Received</p>
                    <h4 className="mb-0 mt-1 fw-medium">{currency(totals.received)}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4 col-sm-12">
              <div className="card h-100 shadow-sm bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-red"><FaRupeeSign size={18} color="#fff" /></div>
                  <div>
                    <p className="mb-1 text-uppercase">Remaining Amount</p>
                    <h4 className="mb-0 mt-1 fw-medium">{currency(totals.remaining)}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card mt-4">
            <div className="card-header d-flex justify-content-between">
              <h4 className="card-title">Users Details</h4>
              <button type="button" className="btn btn-outline-primary" onClick={openAdd}>
                <i className="fas fa-plus me-1"></i> Add User
              </button>
            </div>
            <div className="card-body pt-0">
              {error && <div className="alert alert-warning">{error}</div>}
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead className="table-light text-nowrap">
                    <tr>
                      <th>Name</th>
                      <th>Mobile No</th>
                      <th>Room No</th>
                      <th>Amount</th>
                      <th>Paid Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-nowrap">
                    {users.length === 0 ? (
                      <tr><td colSpan="6" className="text-center text-muted py-4">No dues found.</td></tr>
                    ) : (
                      users.map(u => (
                        <tr key={u.id}>
                          <td className="d-flex align-items-center"><i className="fas fa-user-circle fa-lg text-primary me-2" />{u.name}</td>

                          {/* mobile column: single-line, ellipsis, title for full value */}
                          <td className="mobile-col" title={u.mobile}>{u.mobile}</td>

                          <td className="room-col">{u.roomNo}</td>
                          <td>{currency(u.amount)}</td>
                          <td>{formatDate(u.paidDate)}</td>
                          <td>{renderStatusBadge(u.active)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Modal */}
          {isModalOpen && (
            <>
              <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 2000 }} aria-modal="true" role="dialog">
                <div className="modal-dialog">
                  <div className="modal-content">
                    <form onSubmit={handleSubmit}>
                      <div className="modal-header">
                        <h5 className="modal-title">Add User Detail</h5>
                        <button type="button" className="btn-close" onClick={closeModal} aria-label="Close" />
                      </div>
                      <div className="modal-body">
                        <div className="mb-2"><label className="form-label">Full Name</label><input type="text" className="form-control" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required /></div>
                        <div className="mb-2"><label className="form-label">Mobile</label><input type="text" className="form-control" value={form.mobile} onChange={(e) => setForm(f => ({ ...f, mobile: e.target.value }))} required /></div>
                        <div className="mb-2"><label className="form-label">Room No</label><input type="text" className="form-control" value={form.roomNo} onChange={(e) => setForm(f => ({ ...f, roomNo: e.target.value }))} required /></div>
                        <div className="mb-2"><label className="form-label">Amount</label><input type="number" className="form-control" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))} required min="0" /></div>
                        <div className="mb-2"><label className="form-label">Paid Date</label><input type="date" className="form-control" value={form.paidDate} onChange={(e) => setForm(f => ({ ...f, paidDate: e.target.value }))} required /></div>
                        <div className="form-check form-switch mt-2">
                          <input type="checkbox" className="form-check-input" checked={!!form.active} onChange={(e) => setForm(f => ({ ...f, active: e.target.checked }))} id="paidSwitchDue" />
                          <label className="form-check-label" htmlFor="paidSwitchDue">Mark as Active (Paid)</label>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                          {submitting ? "Saving..." : "Add User"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="modal-backdrop fade show" style={{ zIndex: 1500 }} onClick={closeModal} aria-hidden="true" />
            </>
          )}

          {/* Styles */}
          <style>{`
            .icon-circle { width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(15,23,42,0.06); transition: transform .18s ease, box-shadow .18s ease; }
            .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
            .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }
            .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
            .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
            .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
            .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
            .card { border-radius:12px; }

            /* mobile number single-line + ellipsis */
            .mobile-col {
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              max-width: 150px;
            }

            /* Room No column keep compact on small screens */
            .room-col {
              white-space: nowrap;
              max-width: 80px;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            @media (max-width: 520px) {
              .mobile-col { max-width: 110px; font-size: 14px; }
              .room-col { max-width: 60px; font-size: 14px; }
            }
          `}</style>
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
