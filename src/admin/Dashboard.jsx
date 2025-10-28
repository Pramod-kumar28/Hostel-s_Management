











// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import ApexCharts from "apexcharts";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useNavigate, Link } from "react-router-dom";
import {
  FaWallet,
  FaHome,
  FaUser,
  FaBed,
  FaBell,
  FaUserFriends,
  FaEdit,
} from "react-icons/fa";
import { RiErrorWarningFill } from "react-icons/ri";
import axiosClient from "../Utils/axiosClient";

const VALID_PLANS = ["basic", "standard", "premium"];
const DEFAULT_MESS_MENU = [
  "Monday Veg Curry",
  "Tuesday Egg",
  "Wednesday Chicken",
  "Thursday Chapathi",
  "Friday Egg Rice",
  "Saturday Veg Rice",
  "Sunday Chicken Rice",
];

const Dashboard = () => {
  const navigate = useNavigate();

  const defaultPieData = [
    { name: "Paid", value: 70 },
    { name: "Pending", value: 20 },
    { name: "Overdue", value: 10 },
  ];
  const COLORS = ["rgb(70, 169, 235)", "rgb(253, 245, 0)", "#dc3545"];

  const [summary, setSummary] = useState({
    rooms: 0,
    tenants: 0,
    beds: 0,
    totalAmount: 0,
    notifications: 0,
    complaints: 0,
    plan: "standard",
  });
  const [occupancyPercent, setOccupancyPercent] = useState(0);
  const [pieData, setPieData] = useState(defaultPieData);
  const [staffMembers, setStaffMembers] = useState([]);
  const [messMenu, setMessMenu] = useState(DEFAULT_MESS_MENU.slice());
  const [loading, setLoading] = useState(true);

  const [isMessEditOpen, setIsMessEditOpen] = useState(false);
  const [messDraft, setMessDraft] = useState(DEFAULT_MESS_MENU.slice());
  const [messSaving, setMessSaving] = useState(false);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editStaff, setEditStaff] = useState({ id: null, name: "", phone: "" });

  // --- Plan detection ---
  useEffect(() => {
    let plan = null;
    try {
      if (typeof window !== "undefined" && window.APP_SUBSCRIPTION) {
        const w = window.APP_SUBSCRIPTION;
        if (typeof w === "string") plan = w;
        else if (w && typeof w.plan === "string") plan = w.plan;
      }
    } catch (e) {}
    if (!plan) {
      try {
        const p = localStorage.getItem("subscriptionPlan");
        if (p) plan = p;
      } catch (e) {}
    }
    plan = (plan || summary.plan || "standard").toLowerCase();
    if (!VALID_PLANS.includes(plan)) plan = "standard";
    setSummary((s) => ({ ...s, plan }));
  }, []);

  // --- Fetch data ---
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    const fetchAll = async () => {
      try {
        const [roomsRes, tenantsRes] = await Promise.all([
          axiosClient.get("/api/v1/rooms?hostel_id=1", { signal: controller.signal }),
          axiosClient.get("/api/v1/tenants", { signal: controller.signal }),
        ]);

        const roomsCount = Array.isArray(roomsRes.data) ? roomsRes.data.length : 0;
        const tenantsCount = Array.isArray(tenantsRes.data) ? tenantsRes.data.length : 0;

        if (mounted) {
          setSummary((prev) => ({
            ...prev,
            rooms: roomsCount,
            tenants: tenantsCount,
            beds: roomsCount * 2,
            totalAmount: tenantsCount * 5000,
          }));

          setOccupancyPercent(
            roomsCount ? Math.round((tenantsCount / (roomsCount * 2)) * 100) : 0
          );
        }

        const [staffRes, messMenuRes] = await Promise.allSettled([
          axiosClient.get("/api/dashboard/staff", { signal: controller.signal }),
          axiosClient.get("/api/v1/mess-menu", { signal: controller.signal }),
        ]);

        if (staffRes.status === "fulfilled" && Array.isArray(staffRes.value?.data)) {
          setStaffMembers(staffRes.value.data);
        }

        if (messMenuRes.status === "fulfilled" && Array.isArray(messMenuRes.value?.data)) {
          const mm = messMenuRes.value.data;
          if (mm.length === 7) setMessMenu(mm);
          else setMessMenu(DEFAULT_MESS_MENU.slice());
        }

        setLoading(false);
      } catch (err) {
        console.warn("Dashboard fetch error:", err);
        if (mounted) setLoading(false);
        setMessMenu(DEFAULT_MESS_MENU.slice());
      }
    };

    fetchAll();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  // --- ApexCharts for occupancy ---
  useEffect(() => {
    let chart1;
    if (document.querySelector("#cashflow")) {
      const options = {
        chart: { type: "radialBar", height: 260 },
        series: [Number(occupancyPercent) || 0],
        labels: ["Occupancy"],
        colors: ["#3B82F6"],
        plotOptions: {
          radialBar: {
            hollow: { size: "60%" },
            dataLabels: {
              value: { fontSize: "22px" },
            },
          },
        },
      };
      chart1 = new ApexCharts(document.querySelector("#cashflow"), options);
      chart1.render();
    }
    return () => {
      if (chart1) chart1.destroy();
    };
  }, [occupancyPercent]);

  const planLabel =
    {
      basic: { text: "Basic", badgeClass: "badge bg-secondary" },
      standard: { text: "Standard", badgeClass: "badge bg-primary" },
      premium: { text: "Premium", badgeClass: "badge bg-warning text-dark" },
    }[summary.plan] || { text: "Standard", badgeClass: "badge bg-primary" };

  // --- Mess menu helpers ---
  const openMessEditor = () => {
    setMessDraft(messMenu.slice());
    setIsMessEditOpen(true);
  };
  const closeMessEditor = () => {
    setIsMessEditOpen(false);
    setMessDraft(messMenu.slice());
  };
  const handleMessInput = (index, value) => {
    setMessDraft((prev) => {
      const next = prev.slice();
      next[index] = String(value || "").trim();
      return next;
    });
  };
  const buildMessPayload = (draft) => {
    return draft.map((entry, idx) => {
      const trimmed = String(entry || "").trim();
      if (!trimmed) {
        const [, ...food] = DEFAULT_MESS_MENU[idx].split(" ");
        return food.join(" ");
      }
      const dayPrefix = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"][idx];
      const lower = trimmed.toLowerCase();
      if (lower.startsWith(dayPrefix)) {
        const parts = trimmed.split(" ").slice(1);
        return parts.join(" ") || DEFAULT_MESS_MENU[idx].split(" ").slice(1).join(" ");
      }
      return trimmed;
    });
  };
  const saveMessMenu = async () => {
    setMessSaving(true);
    const previous = messMenu.slice();
    const payloadArray = buildMessPayload(messDraft);
    setMessMenu(payloadArray.map((food, idx) => `${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][idx]} ${food}`));
    try {
      const res = await axiosClient.put("/api/dashboard/messmenu", { menu: payloadArray });
      if (res && res.data) {
        const d = res.data;
        if (Array.isArray(d)) {
          setMessMenu(d.map((food, idx) => `${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][idx]} ${String(food || DEFAULT_MESS_MENU[idx].split(" ").slice(1).join(" "))}`));
        } else if (d.menu && Array.isArray(d.menu)) {
          setMessMenu(d.menu.map((food, idx) => `${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][idx]} ${String(food || DEFAULT_MESS_MENU[idx].split(" ").slice(1).join(" "))}`));
        }
      }
    } catch (err) {
      if (err && err.response && err.response.status === 404) {
        try {
          const postRes = await axiosClient.post("/api/dashboard/messmenu", { menu: payloadArray });
          if (postRes && postRes.data && Array.isArray(postRes.data)) {
            setMessMenu(postRes.data.map((food, idx) => `${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][idx]} ${String(food || DEFAULT_MESS_MENU[idx].split(" ").slice(1).join(" "))}`));
          }
        } catch {
          setMessMenu(previous);
        }
      } else {
        setMessMenu(previous);
      }
    } finally {
      setMessSaving(false);
      setIsMessEditOpen(false);
    }
  };

  // --- Staff helpers ---
  const openEdit = (staff) => {
    setEditStaff({ ...staff });
    setIsEditOpen(true);
  };
  const closeEdit = () => {
    setIsEditOpen(false);
    setEditStaff({ id: null, name: "", phone: "" });
  };
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditStaff((s) => ({ ...s, [name]: value }));
  };
  const saveEdit = (e) => {
    e.preventDefault();
    const nameTrimmed = (editStaff.name || "").trim();
    if (!nameTrimmed) return;
    if (editStaff.id === null || typeof editStaff.id === "undefined") {
      setStaffMembers((prev) => {
        const maxId = prev.length ? Math.max(...prev.map((p) => p.id || 0)) : 0;
        const newId = maxId + 1 || Date.now();
        return [...prev, { id: newId, name: nameTrimmed, phone: editStaff.phone || "" }];
      });
    } else {
      setStaffMembers((prev) =>
        prev.map((s) => (s.id === editStaff.id ? { ...s, name: nameTrimmed, phone: editStaff.phone || "" } : s))
      );
    }
    closeEdit();
  };

  const fmtCurrency = (v) => `₹ ${Number(v || 0).toLocaleString()}`;

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* Page Title */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Admin Dashboard</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item">
                      <Link to="#">stayway</Link>
                    </li>
                    <li className="breadcrumb-item active">Admin Dashboard</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Upgrade Plan + Stats */}
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-5">
              <div className="row d-flex align-items-center justify-content-center ">
                <div className="col-md-10">
                  <div className="card bg-welcome-img overflow-hidden w-100 h-100">
                    <div className="card-body">
                      <h3 className="text-white fw-semibold fs-20 lh-base">
                        Upgrade your plan for <br /> Great experience
                      </h3>
                      <div className="d-flex align-items-center my-3">
                        <div>
                          <small className="text-white">Current plan</small>
                          <div>
                            <span className={planLabel.badgeClass} style={{ fontSize: "0.9rem" }}>
                              {planLabel.text}
                            </span>
                          </div>
                        </div>
                        <div className="ms-auto">
                          <Link to="/admin/subscription" className="btn btn-sm btn-danger">
                            Manage Subscription
                          </Link>
                        </div>
                      </div>
                      <img src="assets/images/extra/fund.png" alt="" className="mb-n4 float-end" height="107" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="col-lg-7">
              <div className="row justify-content-center g-3">
                <div className="col-md-6 col-sm-12">
                  <Link to="/admin/property/rooms" style={{ textDecoration: "none" }}>
                    <div className="card h-100 shadow-sm bg-corner-img">
                      <div className="card-body d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-blue">
                          <FaHome size={18} color="#fff" />
                        </div>
                        <div>
                          <p className="mb-1 text-uppercase">total Rooms</p>
                          <h4 className="mt-1 mb-0 fw-medium">{loading ? "..." : summary.rooms}</h4>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="col-md-6 col-sm-12">
                  <Link to="/admin/persons/tenant" style={{ textDecoration: "none" }}>
                    <div className="card h-100 shadow-sm bg-corner-img">
                      <div className="card-body d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-purple">
                          <FaUserFriends size={18} color="#fff" />
                        </div>
                        <div>
                          <p className="mb-1 text-uppercase">total tenants</p>
                          <h4 className="mb-0 mt-1 fw-medium">{loading ? "..." : summary.tenants}</h4>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="col-md-6 col-sm-12">
                  <Link to="/admin/property/rooms" style={{ textDecoration: "none" }}>
                    <div className="card h-100 shadow-sm bg-corner-img">
                      <div className="card-body d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-green">
                          <FaBed size={18} color="#fff" />
                        </div>
                        <div>
                          <p className="mb-1 text-uppercase">total Beds</p>
                          <h4 className="mb-0 mt-1 fw-medium">{loading ? "..." : summary.beds}</h4>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="col-md-6 col-sm-12">
                  <Link to="/admin/payment" style={{ textDecoration: "none" }}>
                    <div className="card h-100 shadow-sm bg-corner-img">
                      <div className="card-body d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-blue">
                          <FaWallet size={18} color="#fff" />
                        </div>
                        <div>
                          <p className="mb-1 text-uppercase ">Total Amount</p>
                          <h4 className="mb-0 mt-1 fw-medium">{loading ? "..." : fmtCurrency(summary.totalAmount)}</h4>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="col-md-6 col-sm-12">
                  <Link to="/admin/notifications" style={{ textDecoration: "none" }}>
                    <div className="card h-100 shadow-sm bg-corner-img">
                      <div className="card-body d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-red">
                          <FaBell size={18} color="#fff" />
                        </div>
                        <div>
                          <p className="mb-1 text-uppercase">Notifications</p>
                          <h4 className="mb-0 mt-1 fw-medium">{loading ? "..." : summary.notifications}</h4>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="col-md-6 col-sm-12">
                  <Link to="/admin/complaints" style={{ textDecoration: "none" }}>
                    <div className="card h-100 shadow-sm bg-corner-img">
                      <div className="card-body d-flex align-items-center gap-3">
                        <div className="icon-circle gradient-warning">
                          <RiErrorWarningFill size={18} color="#fff" />
                        </div>
                        <div>
                          <p className="mb-1 text-uppercase">Complaints</p>
                          <h4 className="mb-0 mt-1 fw-medium">{loading ? "..." : summary.complaints}</h4>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Main Section */}
          <div className="row justify-content-center mt-4">
            <div className="col-md-12 col-lg-6">
              <div className="card mb-4">
                <div className="card-header">
                  <h4 className="card-title">Occupancy Rate</h4>
                </div>
                <div className="card-body pt-0">
                  <div id="cashflow" className="apex-charts pill-bar"></div>
                </div>
              </div>

              <div className="card">
                <div className="card-header d-flex align-items-center">
                  <h4 className="card-title mb-0">Staff Members</h4>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary ms-auto"
                    onClick={() => {
                      setEditStaff({ id: null, name: "", phone: "" });
                      setIsEditOpen(true);
                    }}
                  >
                    + Add / Edit
                  </button>
                </div>

                <div className="card-body pt-0">
                  <div className="table-responsive">
                    <table className="table table-striped mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Name</th>
                          <th>Phone</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {staffMembers.length > 0 ? (
                          staffMembers.map((staff, i) => (
                            <tr key={staff.id || i}>
                              <td>{staff.id || i + 1}</td>
                              <td>{staff.name}</td>
                              <td>{staff.phone}</td>
                              <td className="text-end">
                                <div className="d-flex justify-content-end gap-2">
                                  <button className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(staff)}>
                                    <i className="las la-edit"></i>
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => setStaffMembers((prev) => prev.filter((s) => s.id !== staff.id))}
                                  >
                                    <i className="las la-trash"></i>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="text-center text-muted">
                              No staff members found. (0)
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="col-md-12 col-lg-6">
              <div className="card mb-4">
                <div className="card-header">
                  <h4 className="card-title">Fee Collection</h4>
                </div>
                <div className="card-body pt-0">
                  <div style={{ width: "100%", height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label>
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Mess Menu (backend-driven) */}
              <div className="card">
                <div className="card-header d-flex align-items-center">
                  <h4 className="card-title">Mess Menu</h4>
                  <button className="btn btn-sm btn-outline-secondary ms-auto" onClick={openMessEditor}>
                    <FaEdit /> &nbsp; Edit Mess Menu
                  </button>
                </div>
                <div className="card-body pt-0">
                  <table className="table mb-0">
                    <tbody>
                      {messMenu && messMenu.length
                        ? messMenu.map((item, i) => {
                            const [day, ...food] = String(item).split(" ");
                            return (
                              <tr key={i}>
                                <td>{day}</td>
                                <td className="text-end">{food.join(" ")}</td>
                              </tr>
                            );
                          })
                        : DEFAULT_MESS_MENU.map((item, i) => {
                            const [day, ...food] = item.split(" ");
                            return (
                              <tr key={i}>
                                <td>{day}</td>
                                <td className="text-end">{food.join(" ")}</td>
                              </tr>
                            );
                          })}
                    </tbody>
                  </table>
                </div>
              </div>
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
        
      </div>

      {/* Mess Menu Edit Modal */}
      {isMessEditOpen && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.4)" }} tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Mess Menu</h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={closeMessEditor}></button>
              </div>
              <div className="modal-body">
                <p className="text-muted">Edit meals for each day. You can enter just the food (recommended) or type full "Day Food".</p>
                <div className="row g-2">
                  {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((day, idx) => {
                    // remove day prefix if present for initial input
                    const current = messDraft[idx] || "";
                    let valueForInput = current;
                    // if current contains day prefix like "Monday Veg", remove it for better UX
                    const lc = String(current).toLowerCase();
                    if (lc.startsWith(day.toLowerCase())) {
                      valueForInput = current.split(" ").slice(1).join(" ");
                    }
                    return (
                      <div className="col-12 col-md-6" key={day}>
                        <label className="form-label">{day}</label>
                        <input
                          type="text"
                          className="form-control"
                          value={valueForInput}
                          onChange={(e) => handleMessInput(idx, e.target.value)}
                          placeholder={`e.g. Veg Curry`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-sm btn-light" onClick={closeMessEditor} disabled={messSaving}>
                  Cancel
                </button>
                <button type="button" className="btn btn-sm btn-primary" onClick={saveMessMenu} disabled={messSaving}>
                  {messSaving ? "Saving..." : "Save Mess Menu"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Staff Edit/Add Modal */}
      {isEditOpen && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.4)" }} tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-sm modal-dialog-centered" role="document">
            <div className="modal-content">
              <form onSubmit={saveEdit}>
                <div className="modal-header">
                  <h5 className="modal-title">{editStaff.id ? "Edit Staff" : "Add Staff"}</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={closeEdit}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input name="name" value={editStaff.name} onChange={handleEditChange} className="form-control" placeholder="Enter name" required />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Phone</label>
                    <input name="phone" value={editStaff.phone} onChange={handleEditChange} className="form-control" placeholder="Enter phone" />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-sm btn-light" onClick={closeEdit}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm btn-primary">
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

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
            .gradient-warning { background: linear-gradient(135deg, #fbbf24, #f59e0b); }

            .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
            .card { border-radius: 12px; }

            @media (max-width: 991px) {
              .page-title-box { gap: 8px; }
            }
            @media (max-width: 720px) {
              .donut-occupancy-wrapper { flex-direction: column; align-items: stretch; }
              .donut-occupancy-wrapper > div { width: 100% !important; max-width: none !important; }
              .donut-svg-box { margin-bottom: 12px; }
            }
            @media (max-width: 520px) {
              .icon-circle { width: 36px; height: 36px; border-radius: 8px; }
              .page-title { font-size: 18px; }
            }
          `}</style>
        
         
    </div>
  );
};

export default Dashboard;
