
// src/tenant/Profile.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/*
  Enhanced Profile.jsx (Super Admin content)
  - Same fields, same layout, same CSS.
  - Only the default text/content now reflects a Super Admin.
*/

export default function Profile() {
  // INITIAL SUPER ADMIN values (fields unchanged)
  const [admin, setAdmin] = useState({
    name: "Super Admin",
    username: "@superadmin",
    language: "English / Hindi / Telugu",
    email: "superadmin@stayway.com",
    phone: "+91 90000 00000",
    position: "Super Admin",
    education: "MBA, Operations Management",
    birthDate: "01 January 1987",
    about:
      "Platform-wide administrator responsible for governance, security, billing, and compliance. Oversees all properties, roles & permissions, audit logs, and escalations to ensure smooth operations across the Stayway ecosystem.",
  });

  const [profileImage, setProfileImage] = useState("assets/images/users/superadmin.png");
  const [showEditForm, setShowEditForm] = useState(false); // big modal editor (avatar card "Edit")
  const [showPersonalModal, setShowPersonalModal] = useState(false); // personal info popup
  const [personalDraft, setPersonalDraft] = useState({});
  const [status, setStatus] = useState("Available");
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const modalRef = useRef(null);
  const personalModalRef = useRef(null);
  const lastObjectUrlRef = useRef(null);

  // Inject CSS (UNCHANGED)
  useEffect(() => {
    if (document.getElementById("profile-enhanced-styles")) return;
    const css = `
:root {
  --bg-image: url('assets/images/profile-bg.jpg'); /* change to your background image path */
  --bg: #f6f9ff;
  --card: #ffffff;
  --muted: #6b7280;
  --accent: #2563eb;
  --accent-2: #06b6d4;
  --radius: 12px;
  --shadow: 0 8px 30px rgba(10,20,40,0.06);
  --text: #07101a;
  --success: #10b981;
}
:root[data-bs-theme="dark"], [data-bs-theme="dark"] {
  --bg: linear-gradient(180deg,#061226,#081423);
  --card: #0f1724;
  --muted: #94a3b8;
  --accent: #60a5fa;
  --accent-2: #06b6d4;
  --shadow: 0 8px 30px rgba(1,5,12,0.6);
  --text: #e6eef8;
  --success: #34d399;
}

.page-wrapper {
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  padding: 0px;
  -webkit-font-smoothing:antialiased;
  font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
  background-image: linear-gradient(180deg, rgba(255,255,255,0.6), rgba(255,255,255,0.55)), var(--bg-image);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
:root[data-bs-theme="dark"] .page-wrapper {
  background-image: linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0.45)), var(--bg-image);
}

.page-content { max-width: var(--page-width); margin:0 auto; }
.card { background: var(--card); border-radius: var(--radius); box-shadow: var(--shadow); border: none; overflow: hidden; transition: transform .18s ease, box-shadow .18s ease; }
.card:hover { transform: translateY(-6px); box-shadow: 0 18px 50px rgba(2,6,23,0.08); }
.card-header { padding: 14px 16px; font-weight:700; background: transparent; border-bottom: none; }
.card-body { padding: 14px 16px; }

.img-bg { height: 84px; background: linear-gradient(90deg,var(--accent),var(--accent-2)); border-radius: 12px 12px 0 0; }
.position-relative { display:flex; justify-content:center; align-items:center; flex-direction:column; gap:8px; padding-bottom:8px; }

.rounded-circlse { border-radius:50%; border: 4px solid rgba(255,255,255,0.9); width: 96px; height: 96px; object-fit:cover; background: #fff; }

.upload-btn { display:inline-flex; gap:8px; align-items:center; cursor:pointer; font-size:13px; padding:6px 10px; border-radius:10px; background: linear-gradient(90deg,#fff,#f3f4f6); color:var(--accent); border: none; box-shadow: 0 6px 20px rgba(2,6,23,0.03); }
:root[data-bs-theme="dark"] .upload-btn { background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); color:var(--accent); }

/* Read-only personal info list */
.list-unstyled { padding-left: 0; margin-bottom: 0; list-style:none; }
.list-unstyled li { padding:10px 0; border-bottom: 1px dashed rgba(0,0,0,0.06); color:var(--text); display:flex; justify-content:space-between; align-items:center; }
:root[data-bs-theme="dark"] .list-unstyled li { border-bottom: 1px dashed rgba(255,255,255,0.04); color:var(--text); }

.btn { display:inline-flex; align-items:center; gap:8px; padding:8px 12px; border-radius:10px; cursor:pointer; border:none; }
.btn-secondary { background: transparent; color:var(--text); border:1px solid rgba(0,0,0,0.06); }
:root[data-bs-theme="dark"] .btn-secondary { border:1px solid rgba(255,255,255,0.04); }
.btn-primary { background: linear-gradient(90deg,var(--accent),var(--accent-2)); color:white; }
.btn-sm { padding:6px 10px; font-size:.9rem; }

/* Advanced stats cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 12px;
}
@media (max-width: 900px) {
  .stats-grid { grid-template-columns: 1fr; }
}
.stats-box {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  padding: 18px 16px;
  border: 1px solid rgba(0,0,0,0.06);
  background:
    radial-gradient(1200px 200px at -10% -20%, rgba(255,255,255,0.75), rgba(255,255,255,0) 40%),
    linear-gradient(180deg, rgba(255,255,255,0.85), rgba(255,255,255,0.65));
  box-shadow:
    0 10px 30px rgba(2,6,23,0.06),
    inset 0 1px 0 rgba(255,255,255,0.6);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
}
:root[data-bs-theme="dark"] .stats-box {
  border-color: rgba(255,255,255,0.06);
  background:
    radial-gradient(1200px 200px at -10% -20%, rgba(255,255,255,0.06), rgba(255,255,255,0) 40%),
    linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03));
  box-shadow:
    0 14px 40px rgba(1,5,12,0.45),
    inset 0 1px 0 rgba(255,255,255,0.05);
}
.stats-box::before {
  content: "";
  position: absolute;
  inset: -2px;
  border-radius: inherit;
  padding: 1px;
  background:
    conic-gradient(from 180deg at 50% 50%,
      var(--accent),
      var(--accent-2),
      var(--success),
      var(--accent));
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
          mask-composite: exclude;
  opacity: .18;
  filter: blur(8px);
  transition: opacity .25s ease, filter .25s ease;
}
.stats-box::after {
  content: "";
  position: absolute;
  right: -30%;
  top: -40%;
  width: 70%;
  height: 140%;
  background: radial-gradient(closest-side, var(--accent-2), transparent 70%);
  opacity: .15;
  transform: rotate(12deg);
  pointer-events: none;
  transition: opacity .25s ease, transform .25s ease;
}
.stats-box:hover { transform: translateY(-4px); box-shadow: 0 18px 50px rgba(2,6,23,0.12); }
:root[data-bs-theme="dark"] .stats-box:hover { box-shadow: 0 22px 60px rgba(1,5,12,0.65); }
.stats-box:hover::before { opacity: .32; filter: blur(6px); }
.stats-box:hover::after  { opacity: .22; transform: rotate(10deg); }
.stats-num {
  font-weight: 900; font-size: 28px; line-height: 1; color: var(--accent);
  letter-spacing: -0.02em; font-variant-numeric: tabular-nums;
  text-shadow: 0 1px 0 rgba(255,255,255,0.6);
}
:root[data-bs-theme="dark"] .stats-num { color: var(--accent); text-shadow: none; filter: drop-shadow(0 2px 8px rgba(0,0,0,0.35)); }
.stats-label { margin-top: 6px; font-size: 13px; letter-spacing: .2px; color: var(--muted); }
.stats-box .stats-num + .stats-label { position: relative; padding-top: 8px; }
.stats-box .stats-num + .stats-label::before {
  content: ""; position: absolute; left: 0; top: 0; width: 44px; height: 2px; border-radius: 2px;
  background: linear-gradient(90deg, var(--accent), var(--accent-2)); opacity: .7;
}

.timeline { padding-left: 8px; margin:0; list-style:none; }
.timeline li { padding:10px 0; display:flex; justify-content:space-between; gap:12px; align-items:center; border-bottom: 1px solid rgba(0,0,0,0.04); }
:root[data-bs-theme="dark"] .timeline li { border-bottom: 1px solid rgba(255,255,255,0.03); }
.timeline .time { color: var(--muted); font-size:12px; }

/* Status badge */
.status-badge { padding:6px 10px; border-radius:999px; font-weight:700; font-size:13px; display:inline-flex; align-items:center; gap:8px; }
.status-Available { background: linear-gradient(90deg,#10b981,#06b6d4); color: white; }
.status-Busy { background: linear-gradient(90deg,#f59e0b,#ef4444); color: white; }
.status-DND { background: linear-gradient(90deg,#ef4444,#a21caf); color: white; }

/* Toast */
.toast { position: fixed; right: 18px; bottom: 18px; background: rgba(15,23,42,0.96); color: white; padding: 10px 14px; border-radius: 8px; box-shadow: 0 8px 30px rgba(2,6,23,0.4); z-index: 9999; }

/* Modal */
.modal-overlay { position: fixed; inset:0; background: rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:9000; }
.modal-inner { width: min(920px, 96%); max-height: 92vh; overflow:auto; border-radius:12px; background:var(--card); padding:18px; }

/* Small modal variant for Personal Info */
.modal-inner.mini {
  width: min(700px, 96%);
  padding: 16px;
  border-radius: 14px;
  box-shadow: 0 20px 70px rgba(2,6,23,0.25);
}

/* Labeled grid for popup form */
.pi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pi-col { display: flex; flex-direction: column; gap: 6px; }
.pi-label { font-size: 12px; font-weight: 700; letter-spacing: .3px; text-transform: uppercase; color: var(--muted); }

/* Inputs inside labeled grid */
.inline-edit-input, .form-control {
  padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.08);
  background: rgba(255,255,255,0.92); transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}
:root[data-bs-theme="dark"] .inline-edit-input, :root[data-bs-theme="dark"] .form-control {
  border: 1px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.03); color: var(--text);
}
.inline-edit-input:focus, .form-control:focus {
  outline: none; border-color: #5b8ef7;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.18);
}

/* ==== FIX: remove right-side gap when sidebar is collapsed (common classnames) ==== */
body.vertical-collpsed .page-content,
body.sidebar-collapsed .page-content,
body.sidebar-closed .page-content,
body[data-sidebar="collapsed"] .page-content {
  max-width: 100% !important;
  margin: 0 !important;
}
body.vertical-collpsed .page-wrapper,
body.sidebar-collapsed .page-wrapper,
body.sidebar-closed .page-wrapper,
body[data-sidebar="collapsed"] .page-wrapper {
  margin-left: 0 !important;
  padding-left: 20px;
  padding-right: 20px;
}
body.vertical-collpsed :root,
body.sidebar-collapsed :root,
body.sidebar-closed :root,
body[data-sidebar="collapsed"] :root { --sidebar-width: 0px; }
body.vertical-collpsed .container,
body.sidebar-collapsed .container,
body.sidebar-closed .container,
body[data-sidebar="collapsed"] .container { padding-left: 0 !important; }

/* ==== FIX: remove right-side gap when our helper class is present ==== */
body.sidebar-collapsed-active .page-content {
  max-width: 100% !important;
  margin: 0 16px !important; /* small side padding */
}
body.sidebar-collapsed-active .page-wrapper {
  margin-left: 0 !important;
  padding-left: 0; padding-right: 0;
}
body.sidebar-collapsed-active .content-page {
  margin-left: 0 !important;
  padding-left: 0 !important;
}

/* Mobile for popup form */
@media (max-width: 640px) {
  .pi-grid { grid-template-columns: 1fr; }
}
`;
    const tag = document.createElement("style");
    tag.id = "profile-enhanced-styles";
    tag.innerHTML = css;
    document.head.appendChild(tag);
  }, []);

  /* ===== Sidebar collapse detector (UNCHANGED) ===== */
  useEffect(() => {
    const BODY = document.body;

    function getSidebarEl() {
      return (
        document.querySelector(".leftside-menu") ||
        document.querySelector("#leftside-menu") ||
        document.querySelector(".sidebar") ||
        document.querySelector(".vertical-menu") ||
        document.querySelector('[data-sidebar="true"]') ||
        document.querySelector('[class*="side-menu"]')
      );
    }

    function sidebarLooksCollapsed(sidebar) {
      const small = sidebar && sidebar.offsetWidth && sidebar.offsetWidth <= 80;
      const bodyFlag =
        BODY.classList.contains("vertical-collpsed") ||
        BODY.classList.contains("vertical-collapsed") ||
        BODY.classList.contains("sidebar-collapsed") ||
        BODY.classList.contains("sidebar-closed") ||
        BODY.getAttribute("data-sidebar") === "collapsed" ||
        BODY.getAttribute("data-sidebar-size") === "condensed";
      return Boolean(small || bodyFlag);
    }

    function applyState() {
      const s = getSidebarEl();
      if (sidebarLooksCollapsed(s)) {
        BODY.classList.add("sidebar-collapsed-active");
      } else {
        BODY.classList.remove("sidebar-collapsed-active");
      }
    }

    // initial
    applyState();

    // watch sidebar size
    const s = getSidebarEl();
    let ro;
    if (s && "ResizeObserver" in window) {
      ro = new ResizeObserver(applyState);
      ro.observe(s);
    }

    // watch attributes on body
    const mo = new MutationObserver(applyState);
    mo.observe(BODY, { attributes: true, attributeFilter: ["class", "data-sidebar", "data-sidebar-size"] });

    window.addEventListener("resize", applyState);

    return () => {
      window.removeEventListener("resize", applyState);
      mo.disconnect();
      if (ro) ro.disconnect();
    };
  }, []);

  // Toast helper (UNCHANGED)
  function showToast(message, ms = 2300) {
    setToast(message);
    setTimeout(() => setToast(null), ms);
  }

  // copy helper (UNCHANGED)
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard");
    } catch {
      showToast("Copy failed");
    }
  }

  // Image upload (UNCHANGED)
  function handleImageUpload(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      showToast("Please upload an image file");
      return;
    }
    const url = URL.createObjectURL(f);
    if (lastObjectUrlRef.current) {
      try { URL.revokeObjectURL(lastObjectUrlRef.current); } catch {}
    }
    lastObjectUrlRef.current = url;
    setProfileImage(url);
    showToast("Profile picture updated");
  }

  function removeProfileImage() {
    if (lastObjectUrlRef.current) {
      try { URL.revokeObjectURL(lastObjectUrlRef.current); } catch {}
      lastObjectUrlRef.current = null;
    }
    setProfileImage("assets/images/users/superadmin.png");
    showToast("Profile picture reset");
  }

  // Full modal edit handlers (UNCHANGED)
  function handleModalChange(e) {
    const { name, value } = e.target;
    setAdmin((s) => ({ ...s, [name]: value }));
  }
  function handleModalSave() {
    setShowEditForm(false);
    showToast("Profile updated");
  }

  // Personal info popup handlers (UNCHANGED)
  function startEditingPersonal() {
    setPersonalDraft({ ...admin });
    setShowPersonalModal(true);
  }
  function cancelEditingPersonal() {
    setPersonalDraft({});
    setShowPersonalModal(false);
  }
  function saveEditingPersonal() {
    setAdmin((s) => ({ ...s, ...personalDraft }));
    setPersonalDraft({});
    setShowPersonalModal(false);
    showToast("Personal information saved");
  }

  // status toggle (UNCHANGED)
  function cycleStatus() {
    setStatus((s) => (s === "Available" ? "Busy" : s === "Busy" ? "DND" : "Available"));
  }

  // relative time helper (UNCHANGED)
  function relTime(ts) {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return `${s}s`;
    if (s < 3600) return `${Math.round(s / 60)}m`;
    if (s < 86400) return `${Math.round(s / 3600)}h`;
    return `${Math.round(s / 86400)}d`;
  }

  useEffect(() => {
    if (showEditForm) {
      const el = modalRef.current?.querySelector("input[name='name']");
      el?.focus();
    }
    if (showPersonalModal) {
      const el = personalModalRef.current?.querySelector("#pi-name");
      el?.focus();
    }
    return () => {
      if (lastObjectUrlRef.current) {
        try { URL.revokeObjectURL(lastObjectUrlRef.current); } catch {}
        lastObjectUrlRef.current = null;
      }
    };
  }, [showEditForm, showPersonalModal]);

  // Super Admin sample stats (FIELD NAMES UNCHANGED)
  const stats = { tenants: 3240, announcements: 128, resolved: 912 };

  // Super Admin recent activity (same structure)
  const activity = [
    { id: 1, text: "Approved onboarding for 3 new properties", time: Date.now() - 1000 * 60 * 25 },
    { id: 2, text: "Updated global roles & permissions policy", time: Date.now() - 1000 * 60 * 60 * 6 },
    { id: 3, text: "Resolved 14 escalated support tickets", time: Date.now() - 1000 * 60 * 60 * 28 },
    { id: 4, text: "Reviewed monthly billing and invoices", time: Date.now() - 1000 * 60 * 60 * 24 * 5 },
  ];

  return (
    <div className="page-wrapper" role="main" aria-label="profile">
      <div className="page-content container-fluid">
        <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title"> Superadmin Profile</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item">
                      <Link to="/superadmin/dashboard">stayway</Link>
                    </li>
                    <li className="breadcrumb-item active">Superadmin Profile</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

        <div className="row justify-content-center">
          {/* LEFT */}
          <div className="col-md-4" style={{ marginBottom: 14 }}>
            <div className="card mb-3">
              <div className="card-body p-0">
                <div className="img-bg" />
                <div className="card-body mt-n6 position-relative" style={{ textAlign: "center" }}>
                  <img src={profileImage} alt="profile" className="rounded-circlse" />
                  <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center", justifyContent: "center" }}>
                    <label className="upload-btn" style={{ cursor: "pointer" }}>
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} />
                      <span onClick={() => fileInputRef.current?.click()}>Upload</span>
                    </label>
                    <button className="btn btn-secondary btn-sm" onClick={removeProfileImage}>Reset</button>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowEditForm(true)}>Edit</button>
                  </div>

                  <h4 style={{ marginTop: 12 }}>{admin.name}</h4>
                  <p className="text-muted">{admin.position}</p>

                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8, justifyContent: "center" }}>
                    <div className={`status-badge status-${status.replace(/\s/g, "")}`}>{status}</div>
                    <button className="btn btn-sm btn-secondary" onClick={cycleStatus}>Change</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Personal Info */}
            <div className="card mb-3">
              <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>Personal Information</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-sm btn-secondary" onClick={startEditingPersonal}>Edit</button>
                </div>
              </div>

              <div className="card-body">
                <ul className="list-unstyled">
                  <li><span style={{ fontWeight: 700 }}>Name</span> <span>{admin.name}</span></li>
                  <li><span style={{ fontWeight: 700 }}>Birth Date</span> <span>{admin.birthDate}</span></li>
                  <li><span style={{ fontWeight: 700 }}>Position</span> <span>{admin.position}</span></li>
                  <li><span style={{ fontWeight: 700 }}>Education</span> <span>{admin.education}</span></li>
                  <li><span style={{ fontWeight: 700 }}>Languages</span> <span>{admin.language}</span></li>
                  <li style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><strong>Phone</strong>: {admin.phone}</div>
                    <button className="btn btn-sm btn-secondary" onClick={() => { navigator.clipboard?.writeText(admin.phone); showToast("Phone copied"); }}>Copy</button>
                  </li>
                  <li style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><strong>Email</strong>: {admin.email}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => copyToClipboard(admin.email)}>Copy</button>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="col-md-8">
            <div className="stats-grid mb-3">
              <div className="stats-box card">
                <div className="stats-num">{stats.tenants}</div>
                <div className="stats-label">Active Tenants Across Properties</div>
              </div>
              <div className="stats-box card">
                <div className="stats-num">{stats.announcements}</div>
                <div className="stats-label">Global Announcements</div>
              </div>
              <div className="stats-box card">
                <div className="stats-num">{stats.resolved}</div>
                <div className="stats-label">Escalations Resolved</div>
              </div>
            </div>

            <div className="card mb-3">
              <div className="card-header">About</div>
              <div className="card-body">
                <p style={{ margin: 0 }}>{admin.about}</p>
              </div>
            </div>

            <div className="card">
              <div className="card-header">Recent Activity</div>
              <div className="card-body">
                <ul className="timeline">
                  {activity.map((a) => (
                    <li key={a.id}>
                      <div>{a.text}</div>
                      <div className="time">{relTime(a.time)}</div>
                    </li>
                  ))}
                </ul>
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

        {/* Full modal editor (big) */}
        {showEditForm && (
          <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setShowEditForm(false)}>
            <div className="modal-inner" ref={modalRef} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4>Edit Profile</h4>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setShowEditForm(false)}>Close</button>
                </div>
              </div>

              <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label className="form-label">Name</label>
                  <input name="name" value={admin.name} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Username</label>
                  <input name="username" value={admin.username} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Birth Date</label>
                  <input name="birthDate" value={admin.birthDate} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Position</label>
                  <input name="position" value={admin.position} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Education</label>
                  <input name="education" value={admin.education} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Languages</label>
                  <input name="language" value={admin.language} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Phone</label>
                  <input name="phone" value={admin.phone} onChange={handleModalChange} className="form-control" />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input name="email" value={admin.email} onChange={handleModalChange} className="form-control" />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">About</label>
                  <textarea name="about" value={admin.about} onChange={handleModalChange} className="form-control" rows={4} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
                <button className="btn btn-secondary" onClick={() => setShowEditForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleModalSave}>Save</button>
              </div>
            </div>
          </div>
        )}

        {/* Personal Information popup */}
        {showPersonalModal && (
          <div className="modal-overlay" role="dialog" aria-modal="true" onClick={cancelEditingPersonal}>
            <div className="modal-inner mini" ref={personalModalRef} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ margin: 0 }}>Edit Personal Information</h4>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={cancelEditingPersonal}>Close</button>
                </div>
              </div>

              <div style={{ marginTop: 12 }} className="pi-grid">
                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-name">Name</label>
                  <input id="pi-name" className="inline-edit-input"
                         value={personalDraft.name || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, name: e.target.value }))} />
                </div>
                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-username">Username</label>
                  <input id="pi-username" className="inline-edit-input"
                         value={personalDraft.username || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, username: e.target.value }))} />
                </div>

                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-birth">Birth Date</label>
                  <input id="pi-birth" className="inline-edit-input"
                         value={personalDraft.birthDate || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, birthDate: e.target.value }))} />
                </div>
                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-position">Position</label>
                  <input id="pi-position" className="inline-edit-input"
                         value={personalDraft.position || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, position: e.target.value }))} />
                </div>

                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-education">Education</label>
                  <input id="pi-education" className="inline-edit-input"
                         value={personalDraft.education || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, education: e.target.value }))} />
                </div>
                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-language">Languages</label>
                  <input id="pi-language" className="inline-edit-input"
                         value={personalDraft.language || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, language: e.target.value }))} />
                </div>

                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-phone">Phone</label>
                  <input id="pi-phone" className="inline-edit-input"
                         value={personalDraft.phone || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, phone: e.target.value }))} />
                </div>
                <div className="pi-col">
                  <label className="pi-label" htmlFor="pi-email">Email</label>
                  <input id="pi-email" className="inline-edit-input"
                         value={personalDraft.email || ""}
                         onChange={(e) => setPersonalDraft((d) => ({ ...d, email: e.target.value }))} />
                </div>

                <div className="pi-col" style={{ gridColumn: "1 / -1" }}>
                  <label className="pi-label" htmlFor="pi-about">About</label>
                  <textarea id="pi-about" className="form-control" rows={4}
                            value={personalDraft.about || ""}
                            onChange={(e) => setPersonalDraft((d) => ({ ...d, about: e.target.value }))} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
                <button className="btn btn-secondary" onClick={cancelEditingPersonal}>Cancel</button>
                <button className="btn btn-primary" onClick={saveEditingPersonal}>Save</button>
              </div>
            </div>
          </div>
        )}

        {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}
      </div>
    </div>
  );
}
