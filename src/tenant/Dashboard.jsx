// src/StudentDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import { FaBed } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../Utils/axiosClient";

/* ----------------------------- helpers ----------------------------- */

// tiny GET helper with abort/timeout
async function axiosGet(path, { timeout = 7000 } = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await axiosClient.get(path, { signal: controller.signal });
    return r.data;
  } finally {
    clearTimeout(id);
  }
}

// Resolve tenant/profile by user_id using ONLY query endpoints (no /by-user/*)
async function resolveTenantByUserId(userId) {
  const attempts = [
    `/api/v1/tenants?user_id=${userId}`,
    `/api/v1/tenant-profiles?user_id=${userId}`,
  ];
  for (const url of attempts) {
    try {
      const data = await axiosGet(url);
      const profile = Array.isArray(data) ? (data[0] || null) : data || null;
      if (profile && (profile.id || profile.tenant_id || profile.profile_id)) {
        return {
          id: profile.id || profile.tenant_id || profile.profile_id,
          user_id: profile.user_id ?? userId,
          hostel_id: profile.hostel_id ?? profile.hostelId ?? null,
          full_name: profile.full_name ?? profile.name ?? "",
          room_no: profile.room_no ?? profile.roomNo ?? "",
          phone: profile.phone ?? null,
          email: profile.email ?? null,
          emergencyContact: profile.emergencyContact ?? null,
          avatar: profile.avatar ?? null,
          raw: profile,
        };
      }
    } catch {
      // try next
    }
  }
  return null;
}

/* --- SAME mapping as Foodmenu.jsx (date → weekday, meal_type → slots) --- */
function mapBackendToWeekMenu(data) {
  const menu = {};
  (Array.isArray(data) ? data : []).forEach((entry) => {
    const date = new Date(entry.date);
    const day = date.toLocaleDateString("en-US", { weekday: "long" });
    if (!menu[day]) {
      menu[day] = { breakfast: "", lunch: "", snacks: "", dinner: "" };
    }

    const meal = (entry.meal_type || "").toLowerCase();
    const items = Array.isArray(entry.items)
      ? entry.items.join(", ")
      : String(entry.items || "");

    if (meal.includes("breakfast")) menu[day].breakfast = items;
    else if (meal.includes("lunch")) menu[day].lunch = items;
    else if (meal.includes("snack")) menu[day].snacks = items;
    else if (meal.includes("dinner")) menu[day].dinner = items;
  });
  return menu;
}

/* ---------------------------- component ---------------------------- */

const StudentDashboard = () => {
  // identity + profile
  const [me, setMe] = useState(null);         // /auth/me (user)
  const [tenant, setTenant] = useState(null); // tenant/tenant_profile resolved by user_id
  const [hostel, setHostel] = useState(null); // single hostel by id

  // occupancy for top cards (derived from hostel record)
  const [occupancy, setOccupancy] = useState({
    hostel_id: null,
    date_from: null,
    date_to: null,
    total_beds: 0,
    occupied_beds: 0,
    available_beds: 0,
  });

  // data
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [notices, setNotices] = useState([]);

  // mess menu by weekday (mapped like Foodmenu.jsx)
  const [weeklyMenu, setWeeklyMenu] = useState({});

  // modals/forms
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [menuForm, setMenuForm] = useState({ breakfast: "", lunch: "", snacks: "", dinner: "", time: "" });

  // flags
  const [loadingFromApi, setLoadingFromApi] = useState(true);
  const [apiFailed, setApiFailed] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoadingFromApi(true);
        setApiFailed(false);

        // 1) identity
        const meRes = await axiosGet("/api/v1/auth/me");
        if (!mounted) return;
        setMe(meRes);

        const userId = meRes?.id || meRes?.user_id || meRes?.user?.id;
        if (!userId) throw new Error("auth/me did not include a user id");

        // 2) tenant/profile by user_id (query endpoints only)
        const tenantProfile = await resolveTenantByUserId(userId);
        if (!mounted) return;
        setTenant(tenantProfile);

        const tenantId = tenantProfile?.id || null;
        const hostelId = tenantProfile?.hostel_id || null;

        // 3) fetch remaining (scoped)
        const [
          hostelRes,
          paymentsRes,
          complaintsRes,
          noticesTenantRes,
          noticesHostelRes,
          noticesAllRes,
          menuListRes, // NOTE: GET exactly like Foodmenu → /api/v1/mess-menu (hostel_id injected by axiosClient)
        ] = await Promise.allSettled([
          hostelId ? axiosGet(`/api/v1/hostels/${hostelId}`) : Promise.resolve(null),

          tenantId ? axiosGet(`/api/v1/payments?tenant_id=${tenantId}`) : Promise.resolve([]),
          tenantId ? axiosGet(`/api/v1/complaints?tenant_id=${tenantId}`) : Promise.resolve([]),

          tenantId ? axiosGet(`/api/v1/notices?tenant_id=${tenantId}`) : Promise.resolve([]),
          hostelId ? axiosGet(`/api/v1/notices?hostel_id=${hostelId}`) : Promise.resolve([]),
          axiosGet(`/api/v1/notices`).catch(() => []),

          axiosGet(`/api/v1/mess-menu`).catch(() => []), // <— same as Foodmenu.jsx
        ]);

        if (!mounted) return;

        // hostel
        const hostelObj = hostelRes.status === "fulfilled" ? hostelRes.value : null;
        setHostel(hostelObj);

        // derive occupancy from hostel object
        if (hostelObj) {
          const total = Number(hostelObj.total_beds ?? hostelObj.capacity ?? hostelObj.total ?? 0);
          const occupied = Number(hostelObj.occupied_beds ?? hostelObj.students ?? hostelObj.occupied ?? 0);
          const available = Number(
            hostelObj.available_beds ?? hostelObj.available ?? Math.max(total - occupied, 0)
          );
          setOccupancy({
            hostel_id: hostelObj.id ?? hostelId ?? null,
            date_from: null,
            date_to: null,
            total_beds: total,
            occupied_beds: occupied,
            available_beds: available,
          });
        } else {
          setOccupancy({
            hostel_id: hostelId ?? null,
            date_from: null,
            date_to: null,
            total_beds: 0,
            occupied_beds: 0,
            available_beds: 0,
          });
        }

        // payments/complaints
        setPayments(paymentsRes.status === "fulfilled" && Array.isArray(paymentsRes.value) ? paymentsRes.value : []);
        setComplaints(complaintsRes.status === "fulfilled" && Array.isArray(complaintsRes.value) ? complaintsRes.value : []);

        // notices merge + de-dupe
        const listTenant  = (noticesTenantRes.status  === "fulfilled" && Array.isArray(noticesTenantRes.value))  ? noticesTenantRes.value  : [];
        const listHostel  = (noticesHostelRes.status  === "fulfilled" && Array.isArray(noticesHostelRes.value))  ? noticesHostelRes.value  : [];
        const listGeneral = (noticesAllRes.status     === "fulfilled" && Array.isArray(noticesAllRes.value))     ? noticesAllRes.value     : [];
        const combined = [...listTenant, ...listHostel, ...listGeneral];
        const seen = new Set();
        const deduped = [];
        for (const n of combined) {
          const key = n.id ?? `${n.title}@@${n.date ?? n.created_at ?? ""}`;
          if (!seen.has(key)) { seen.add(key); deduped.push(n); }
        }
        setNotices(deduped);

        // >>> Mess menu (GET same as Foodmenu.jsx) <<<
        const rawMenu = (menuListRes.status === "fulfilled" && Array.isArray(menuListRes.value))
          ? menuListRes.value
          : [];
        setWeeklyMenu(mapBackendToWeekMenu(rawMenu)); // <— identical mapping
      } catch (e) {
        console.warn("Load failed:", e);
        setApiFailed(true);
        setTenant(null);
        setHostel(null);
        setOccupancy({
          hostel_id: null, date_from: null, date_to: null,
          total_beds: 0, occupied_beds: 0, available_beds: 0,
        });
        setPayments([]);
        setComplaints([]);
        setNotices([]);
        setWeeklyMenu({});
      } finally {
        mounted && setLoadingFromApi(false);
      }
    })();

    return () => { mounted = false; };
  }, []);

  /* ------------------------------ derived ------------------------------ */

  // TOP FOUR CARDS — from occupancy JSON derived above
  const totals = useMemo(() => {
    const totalBeds = Number(occupancy.total_beds || 0);
    const filled = Number(occupancy.occupied_beds || 0);
    const vacancy = Number(
      ("available_beds" in occupancy && occupancy.available_beds != null)
        ? occupancy.available_beds
        : Math.max(totalBeds - filled, 0)
    );
    const expectedAdmissions = 20;
    const expectedVacancy = Math.max(vacancy - expectedAdmissions, 0);
    return { totalBeds, filled, vacancy, expectedVacancy };
  }, [occupancy]);

  const currency = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n || 0));

  const todayWeekday = useMemo(() => {
    try { return new Date().toLocaleDateString("en-US", { weekday: "long" }); }
    catch { return "Monday"; }
  }, []);

  /* ------------------------------ profile ------------------------------ */

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", emergencyContact: "" });

  const saveProfile = async (e) => {
    e.preventDefault();
    setTenant((prev) =>
      prev
        ? {
            ...prev,
            full_name: editForm.name,
            email: editForm.email ?? prev.email,
            phone: editForm.phone ?? prev.phone,
            emergencyContact: editForm.emergencyContact ?? prev.emergencyContact,
          }
        : prev
    );
    setShowEditProfile(false);
    try {
      if (tenant?.id) {
        await axiosClient.put(`/api/v1/tenants/${tenant.id}`, {
          full_name: editForm.name,
          email: editForm.email,
          phone: editForm.phone,
          emergencyContact: editForm.emergencyContact,
        }).catch(() => {});
      }
    } catch (err) {
      console.warn("Profile save failed:", err);
    }
  };

  const Navigate = useNavigate();
  const openEdit = () => {
    setEditForm({
      name: tenant?.full_name || me?.name || "",
      email: (tenant?.email ?? me?.email) || "",
      phone: (tenant?.phone ?? me?.phone) || "",
      emergencyContact: (tenant?.emergencyContact ?? me?.emergencyContact) || "",
    });
    setShowEditProfile(true);
  };

  /* ----------------------------- complaints ---------------------------- */

  const submitComplaint = async (e) => {
    e.preventDefault();
    if (!tenant?.id) return;
    const form = new FormData(e.currentTarget);
    const title = (form.get("title") || "").toString().trim();
    const desc = (form.get("desc") || "").toString().trim();
    if (!title) return;

    const id = Date.now();
    const createdAt = new Date().toISOString().slice(0, 10);
    const newComplaint = { id, title, desc, roomNo: tenant?.room_no || "", status: "Pending", createdAt };

    setComplaints((prev) => [newComplaint, ...prev]);

    try {
      await axiosClient.post(`/api/v1/complaints`, { ...newComplaint, tenant_id: tenant.id });
      e.currentTarget.reset();
    } catch (err) {
      console.warn("Complaint submit failed:", err);
    }
  };

  const cancelComplaint = async (id) => {
    if (!window.confirm("Cancel this complaint?")) return;
    const prev = complaints;
    setComplaints((c) => c.filter((x) => x.id !== id));
    try {
      await axiosClient.delete(`/api/v1/complaints/${id}`);
    } catch (err) {
      console.warn("Cancel complaint failed, restoring:", err);
      setComplaints(prev);
    }
  };

  /* ------------------------------- notices ----------------------------- */

  const markNoticeRead = async (id) => {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      if (tenant?.id) {
        await axiosClient.post(`/api/v1/notices/${id}/read`, { tenant_id: tenant.id });
      } else {
        await axiosClient.post(`/api/v1/notices/${id}/read`);
      }
    } catch (err) {
      console.warn("Mark notice read failed:", err);
    }
  };

  /* ------------------------------ mess menu ---------------------------- */

  const stop = (e) => e.stopPropagation();

  const openEditTodayMenu = () => {
    const today = weeklyMenu[todayWeekday] || {};
    setMenuForm({
      breakfast: today.breakfast || "",
      lunch: today.lunch || "",
      snacks: today.snacks || "",
      dinner: today.dinner || "",
      time: today.time || "",
    });
    setShowEditMenu(true);
  };

  // Keep your existing save; GET now matches Foodmenu. (If your backend wants date/meal_type on save, we can switch later.)
  const saveTodayMenu = async (e) => {
    e.preventDefault();
    const payload = {
      breakfast: menuForm.breakfast || "",
      lunch: menuForm.lunch || "",
      snacks: menuForm.snacks || "",
      dinner: menuForm.dinner || "",
      time: menuForm.time || "",
    };

    setWeeklyMenu((prev) => ({
      ...prev,
      [todayWeekday]: { ...(prev[todayWeekday] || {}), ...payload },
    }));
    setShowEditMenu(false);

    try {
      // if you have ids for day-wise rows, patch; else create with day
      const existing = weeklyMenu[todayWeekday];
      if (existing?.id) {
        await axiosClient.patch(`/api/v1/mess-menu/${existing.id}`, { ...payload });
      } else if (tenant?.hostel_id) {
        await axiosClient.post(`/api/v1/mess-menu`, { day: todayWeekday, ...payload });
      }
    } catch (err) {
      console.warn("Saving today's menu failed:", err);
    }
  };

  /* -------------------------------- render ----------------------------- */

  const userName = tenant?.full_name || me?.name || "Student";
  const userEmail = tenant?.email || me?.email || "-";
  const userPhone = tenant?.phone || me?.phone || "-";
  const userEmergency = tenant?.emergencyContact || me?.emergencyContact || "-";

  return (
    <div className="wrapper">
      <div className="page-wrapper">
        <div className="page-content container-fluid">
          {/* Page Title */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Student Dashboard</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item"><Link to="#">Home</Link></li>
                    <li className="breadcrumb-item active">Student Dashboard</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {loadingFromApi && (<div className="alert alert-info py-2 my-2">Loading data…</div>)}
          {!loadingFromApi && apiFailed && (<div className="alert alert-warning py-2 my-2">Couldn’t reach the server — please re-login if needed.</div>)}

          {/* Top Cards */}
          <div className="row g-3">
            <div className="col-12 col-sm-6 col-md-3">
              <div className="card bg-corner-img shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-blue"><FaBed size={18} color="#fff" /></div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Total Beds</p>
                    <h4 className="m-0 fw-medium">{totals.totalBeds}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-md-3">
              <div className="card bg-corner-img shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-green"><FaBed size={18} color="#fff" /></div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Filled Beds</p>
                    <h4 className="m-0 fw-medium">{totals.filled}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-md-3">
              <div className="card bg-corner-img shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-yellow"><FaBed size={18} color="#fff" /></div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Vacancy</p>
                    <h4 className="m-0 fw-medium">{totals.vacancy}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-md-3">
              <div className="card bg-corner-img shadow-sm h-100">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-red"><FaBed size={18} color="#fff" /></div>
                  <div>
                    <p className="text-muted text-uppercase mb-1 fs-12">Expected Vacancy</p>
                    <h4 className="m-0 fw-medium">{totals.expectedVacancy}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="row justify-content-center mt-4">
            <div className="col-md-12 col-lg-6">
              {/* Profile */}
              <div className="card mb-4">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h4 className="card-title">My Profile</h4>
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={openEdit}>Edit</button>
                </div>
                <div className="card-body">
                  <div className="d-flex align-items-center">
                    <img src={tenant?.avatar || '/assets/images/users/image.png'} alt="avatar" className="rounded-circle me-3" height="70" />
                    <div className="flex-grow-1">
                      <h5 className="mb-0">{userName}</h5>
                      <p className="text-muted mb-1">{userEmail}</p>
                      <p className="text-muted mb-0">Phone: {userPhone}</p>
                      <p className="text-muted mb-0">Emergency: {userEmergency}</p>
                      {hostel?.name && <p className="text-muted mb-0">Hostel: {hostel.name}</p>}
                      {hostel?.code && <p className="text-muted mb-0">Code: {hostel.code}</p>}
                    </div>
                  </div>

                  <div className="row mt-3">
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn w-100 text-center"
                        style={{ backgroundColor: "#90EE90", color: "#000", border: "1px solid #90EE90" }}
                        onClick={() => Navigate("/tenant/payment")}
                      >
                        <i className="las la-rupee-sign me-1"></i> Pay Rent
                      </button>
                    </div>
                    <div className="col-6">
                      <button
                        type="button"
                        className="btn w-100"
                        style={{ backgroundColor: "#ebdc58ff", color: "#000", border: "1px solid #ebdc58ff" }}
                        onClick={() => Navigate("/tenant/complaints")}
                      >
                        <i className="las la-exclamation-circle me-1"></i> Raise Complaint
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notices */}
              <div className="card mb-4">
                <div className="card-header"><h4 className="card-title">Notices</h4></div>
                <div className="card-body pt-0">
                  <ul className="list-unstyled mb-0">
                    {notices.length ? notices.map((n) => (
                      <li key={n.id ?? `${n.title}-${n.date}`} className="border-bottom py-2 d-flex justify-content-between">
                        <div>
                          <strong>{n.title}</strong>
                          <div className="text-muted small">{(n.date || n.created_at || "").toString()} — {n.body || n.message}</div>
                        </div>
                        <div className="text-end">
                          <button type="button" className="btn btn-sm btn-link" onClick={() => markNoticeRead(n.id)}>{n.read ? "Read" : "Mark Read"}</button>
                        </div>
                      </li>
                    )) : <li className="text-center text-muted py-3">No notices</li>}
                  </ul>
                </div>
              </div>

              {/* Complaints (list) */}
              <div className="card mb-4">
                <div className="card-header"><h4 className="card-title">My Complaints</h4></div>
                <div className="card-body pt-0">
                  <ul className="list-unstyled mb-0">
                    {complaints.length ? complaints.map((c) => (
                      <li key={c.id} className="border-bottom py-2 d-flex justify-content-between">
                        <div>
                          <strong>{c.title}</strong>
                          <div className="text-muted small">{c.createdAt} — {c.desc}</div>
                        </div>
                        <div className="text-end">
                          <span className={`badge ${c.status === "Resolved" ? "bg-success" : "bg-warning text-dark"}`}>{c.status}</span>
                          <div className="mt-1">
                            {c.status !== "Resolved" && (
                              <button type="button" className="btn btn-sm btn-link" onClick={() => cancelComplaint(c.id)}>Cancel</button>
                            )}
                          </div>
                        </div>
                      </li>
                    )) : <li className="text-center text-muted py-3">No complaints</li>}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right col */}
            <div className="col-md-12 col-lg-6">
              {/* Today's Mess Menu */}
              <div className="card mb-4">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h4 className="card-title mb-0">Today's Mess Menu</h4>
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={openEditTodayMenu}>Edit</button>
                </div>
                <div className="card-body pt-0">
                  <div className="menu-banner rounded p-3 mt-3 d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <span className="menu-dot me-2"></span>
                      <div>
                        <div className="fw-semibold text-white mb-0" style={{ letterSpacing: ".2px" }}>{todayWeekday}</div>
                        <div className="text-white-50 small">Timings: {weeklyMenu[todayWeekday]?.time ?? "-"}</div>
                      </div>
                    </div>
                    <span className="badge bg-light text-dark rounded-pill px-3">Today</span>
                  </div>

                  <div className="row g-3 mt-3">
                    <div className="col-12 col-sm-6 col-xl-4">
                      <div className="meal-card border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center mb-2">
                          <div className="emoji-badge me-2">🍳</div>
                          <strong className="mb-0">Breakfast</strong>
                        </div>
                        <div className="text-muted">{weeklyMenu[todayWeekday]?.breakfast ?? "-"}</div>
                      </div>
                    </div>

                    <div className="col-12 col-sm-6 col-xl-4">
                      <div className="meal-card border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center mb-2">
                          <div className="emoji-badge me-2">🍽</div>
                          <strong className="mb-0">Lunch</strong>
                        </div>
                        <div className="text-muted">{weeklyMenu[todayWeekday]?.lunch ?? "-"}</div>
                      </div>
                    </div>

                    <div className="col-12 col-sm-6 col-xl-4">
                      <div className="meal-card border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center mb-2">
                          <div className="emoji-badge me-2">🧁</div>
                          <strong className="mb-0">Snacks</strong>
                        </div>
                        <div className="text-muted">{weeklyMenu[todayWeekday]?.snacks ?? "-"}</div>
                      </div>
                    </div>

                    <div className="col-12 col-sm-6 col-xl-4">
                      <div className="meal-card border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center mb-2">
                          <div className="emoji-badge me-2">🌙</div>
                          <strong className="mb-0">Dinner</strong>
                        </div>
                        <div className="text-muted">{weeklyMenu[todayWeekday]?.dinner ?? "-"}</div>
                      </div>
                    </div>
                  </div>

                  <details className="mt-3">
                    <summary className="small text-muted" style={{ cursor: "pointer" }}>View full weekly menu</summary>
                    <div className="table-responsive mt-2">
                      <table className="table align-middle mb-0">
                        <thead className="table-light text-nowrap">
                          <tr>
                            <th style={{ whiteSpace: "nowrap" }}>Day</th>
                            <th>Breakfast</th>
                            <th>Lunch</th>
                            <th>Snacks</th>
                            <th>Dinner</th>
                          </tr>
                        </thead>
                        <tbody className="text-nowrap">
                          {Object.keys(weeklyMenu).length ? Object.entries(weeklyMenu).map(([day, items]) => (
                            <tr key={day} className={day === todayWeekday ? "table-primary" : ""}>
                              <td className="fw-medium">{day}</td>
                              <td>{items.breakfast || "-"}</td>
                              <td>{items.lunch || "-"}</td>
                              <td>{items.snacks ?? "-"}</td>
                              <td>{items.dinner || "-"}</td>
                            </tr>
                          )) : <tr><td colSpan={5} className="text-center text-muted py-4">No weekly menu available</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </details>
                </div>
              </div>

              {/* Payments */}
              <div className="card mb-4">
                <div className="card-header"><h4 className="card-title">Payments History</h4></div>
                <div className="card-body pt-0">
                  <div className="table-responsive">
                    <table className="table mb-0">
                      <thead className="table-light">
                        <tr><th>Date</th><th>Amount</th><th>Mode</th><th className="text-end">Action</th></tr>
                      </thead>
                      <tbody>
                        {payments.length ? payments.map((p) => (
                          <tr key={p.id}>
                            <td>{p.date}</td>
                            <td>{currency(p.amount)}</td>
                            <td>{p.mode}</td>
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn rounded-pill btn-outline-danger"
                                onClick={() => {
                                  if (!window.confirm("Delete payment?")) return;
                                  const prev = payments;
                                  setPayments((x) => x.filter((y) => y.id !== p.id));
                                  axiosClient.delete(`/api/v1/payments/${p.id}`).catch(() => setPayments(prev));
                                }}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        )) : <tr><td colSpan={4} className="text-center text-muted py-4">No payments</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <footer className="footer d-print-none mt-5">
            <div className="container-fluid">
              <p className="text-muted mb-0 text-end">Developed by <span className="fw-bold">Design Career Metrics</span></p>
            </div>
          </footer>
        </div>
      </div>

      {/* Modals */}
      {showEditProfile && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 2000 }} onClick={() => setShowEditProfile(false)}>
          <div className="modal-backdrop fade show" style={{ zIndex: 1999 }} onClick={() => setShowEditProfile(false)} />
          <div className="modal-dialog" role="document" onClick={(e) => e.stopPropagation()} style={{ zIndex: 2001 }}>
            <div className="modal-content">
              <form onSubmit={saveProfile}>
                <div className="modal-header">
                  <h5 className="modal-title">Edit Profile</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEditProfile(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-2">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={editForm.name || ""} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" value={editForm.email || ""} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Phone</label>
                    <input type="text" className="form-control" value={editForm.phone || ""} onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Emergency Contact</label>
                    <input type="text" className="form-control" value={editForm.emergencyContact || ""} onChange={(e) => setEditForm((f) => ({ ...f, emergencyContact: e.target.value }))} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn btn-primary w-100">Save</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showEditMenu && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ zIndex: 2000 }} onClick={() => setShowEditMenu(false)}>
          <div className="modal-backdrop fade show" style={{ zIndex: 1999 }} onClick={() => setShowEditMenu(false)} />
          <div className="modal-dialog" role="document" onClick={(e) => e.stopPropagation()} style={{ zIndex: 2001 }}>
            <div className="modal-content">
              <form onSubmit={saveTodayMenu}>
                <div className="modal-header">
                  <h5 className="modal-title">Edit {todayWeekday} Menu</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEditMenu(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-2">
                    <label className="form-label">Breakfast</label>
                    <input type="text" className="form-control" value={menuForm.breakfast} onChange={(e) => setMenuForm((f) => ({ ...f, breakfast: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Lunch</label>
                    <input type="text" className="form-control" value={menuForm.lunch} onChange={(e) => setMenuForm((f) => ({ ...f, lunch: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Snacks</label>
                    <input type="text" className="form-control" value={menuForm.snacks} onChange={(e) => setMenuForm((f) => ({ ...f, snacks: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Dinner</label>
                    <input type="text" className="form-control" value={menuForm.dinner} onChange={(e) => setMenuForm((f) => ({ ...f, dinner: e.target.value }))} />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Timings</label>
                    <input type="text" className="form-control" value={menuForm.time} onChange={(e) => setMenuForm((f) => ({ ...f, time: e.target.value }))} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn btn-primary w-100">Save Menu</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .icon-circle { width: 40px; height: 40px; border-radius: 10px; display:flex; align-items:center; justify-content:center; box-shadow: 0 8px 20px rgba(15,23,42,0.06); transition: transform .18s ease, box-shadow .18s ease; }
        .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
        .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }
        .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
        .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
        .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .gradient-yellow { background: linear-gradient(135deg, #fbbf24, #f59e0b); }
        .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
        .card { border-radius: 12px; }
        .meal-card{ background-color: #ffffff; color: #0f172a; border: 1px solid #eef2f7; }
        .dark .meal-card{ background-color: #0b1220 !important; color: #e5e7eb !important; border-color: #1f2937 !important; }
        .emoji-badge{ background: #f8fafc; border: 1px solid #eef2f7; }
        .dark .emoji-badge{ background: #0f172a !important; border-color: #1f2937 !important; }
        .menu-banner { background: radial-gradient(1200px 400px at -10% -60%, #60a5fa 2%, rgba(96,165,250,0.0) 60%), linear-gradient(135deg, #2563eb 0%, #06b6d4 100%); }
        .menu-dot { width: 10px; height: 10px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px rgba(255,255,255,.2); }
        details[open] summary { opacity: .75; }
        details summary::-webkit-details-marker { display:none; }
      `}</style>
    </div>
  );
};

export default StudentDashboard;