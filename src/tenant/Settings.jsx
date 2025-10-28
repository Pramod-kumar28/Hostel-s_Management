// import React, { useEffect, useState } from "react";
// import {
//   FaChevronLeft,
//   FaTimes,
//   FaSave,
//   FaEdit,
//   FaRegCopy,
//   FaUniversity,
//   FaEnvelope,
//   FaKey,
//   FaEye,
//   FaEyeSlash,
//   FaFileAlt,
//   FaLifeRing,
//   FaDoorOpen,
//   FaLock,
//   FaChartBar,
//   FaSignOutAlt,
//   FaPhoneAlt,
// } from "react-icons/fa";
// import { Link, useNavigate } from "react-router-dom";

// /** Local storage keys (tenant) */
// const TENANT_STORAGE_KEY = "tenant_settings_v1";
// const TENANT_PASS_KEY = "tenant_password_v1"; // demo only
// const MOVEOUT_KEY = "tenant_moveout_requests_v1";

// /** Defaults for tenant */
// const DEFAULTS = {
//   notifications: {
//     allowNotifications: true,
//     allowMessages: true,
//     whatsappUpdates: false,
//     monthlyStatementOn1st: false,
//     notifyOnRentDue: true,
//     notifyOnMaintenance: true,
//     channels: { email: true, sms: false, inApp: true },
//     templates: {
//       rentDue: "Dear {name}, your rent for {month} is due on {dueDate}.",
//       maintenance: "Maintenance scheduled at {time}. Please vacate the common area.",
//     },
//   },
//   payment: {
//     currency: "INR",
//     allowOnlinePayments: true,
//     allowCashPayments: true,
//     allowPartialPayments: true,
//     automatedPaymentReminders: true,
//   },
//   support: {
//     manager: { name: "Hostel Support", email: "support@stayway.com", phone: "+91 90000 00000" },
//     chatHours: "10:00–18:00",
//   },
//   meta: { lastSaved: null },
// };

// const nowLabel = () => new Date().toLocaleString();

// /** Reusable compact password field */
// function PwField({ label, name, value, onChange, visible, onToggle }) {
//   return (
//     <div className="field mb-2">
//       <label className="field-label">{label}</label>
//       <div className="pw-wrap">
//         <input
//           type={visible ? "text" : "password"}
//           className="form-control"
//           name={name}
//           placeholder={label}
//           value={value}
//           onChange={onChange}
//           autoComplete={name === "current" ? "current-password" : "new-password"}
//         />
//         <button type="button" className="pw-toggle" onClick={onToggle} aria-label={visible ? "Hide" : "Show"}>
//           {visible ? <FaEyeSlash /> : <FaEye />}
//         </button>
//       </div>
//     </div>
//   );
// }

// /** Safely merge saved state with defaults so old localStorage won't break the UI */
// function hydrate(saved = {}) {
//   const notifications = { ...DEFAULTS.notifications, ...(saved.notifications || {}) };
//   notifications.channels = { ...DEFAULTS.notifications.channels, ...(notifications.channels || {}) };
//   notifications.templates = { ...DEFAULTS.notifications.templates, ...(notifications.templates || {}) };

//   const payment = { ...DEFAULTS.payment, ...(saved.payment || {}) };
//   const support = {
//     ...DEFAULTS.support,
//     ...(saved.support || {}),
//     manager: { ...DEFAULTS.support.manager, ...(saved.support?.manager || {}) },
//   };

//   return {
//     ...DEFAULTS,
//     ...saved,
//     notifications,
//     payment,
//     support,
//     meta: { ...DEFAULTS.meta, ...(saved.meta || {}) },
//   };
// }

// /** Main Component */
// export default function TenantSettingsPage() {

//   const Navigate = useNavigate();
  
//   // seed demo tenant password
//   useEffect(() => {
//     const existing = localStorage.getItem(TENANT_PASS_KEY);
//     if (!existing) localStorage.setItem(TENANT_PASS_KEY, JSON.stringify({ value: "admin@123" }));
//   }, []);

//   const [state, setState] = useState(() => {
//     try {
//       const raw = localStorage.getItem(TENANT_STORAGE_KEY);
//       const parsed = raw ? JSON.parse(raw) : DEFAULTS;
//       const merged = hydrate(parsed);
//       localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(merged)); // write back hydrated shape
//       return merged;
//     } catch {
//       return DEFAULTS;
//     }
//   });

//   const [active, setActive] = useState(null);
//   const [editMode, setEditMode] = useState(false); // structural parity; not used much here
//   const [toast, setToast] = useState(null);

//   // panel scroll lock
//   useEffect(() => {
//     if (active) document.body.classList.add("has-panel");
//     else document.body.classList.remove("has-panel");
//     return () => document.body.classList.remove("has-panel");
//   }, [active]);

//   // auto-hide toast
//   useEffect(() => {
//     if (!toast) return;
//     const t = setTimeout(() => setToast(null), 2400);
//     return () => clearTimeout(t);
//   }, [toast]);

//   /** Sections (left menu) */
//   const sections = [
//     { key: "notifications", label: "Notifications & Alerts", Icon: FaEnvelope, color: "#f59e0b" },
//     { key: "payment", label: "Payment Preferences", Icon: FaUniversity, color: "#0ea5a4" },
//     { key: "passwords", label: "Manage Password", Icon: FaKey, color: "#06b6d4" },
//     { key: "support", label: "Hostel Management Support", Icon: FaLifeRing, color: "#3b82f6" },
//     { key: "moveout", label: "Send Move-Out Request", Icon: FaDoorOpen, color: "#7c3aed" },
//     { key: "privacy", label: "Privacy Policy", Icon: FaLock, color: "#10b981" },
//     { key: "terms", label: "Terms & Conditions", Icon: FaFileAlt, color: "#64748b" },
//     { key: "data", label: "Data Usage", Icon: FaChartBar, color: "#22c55e" },
//     { key: "logout", label: "Logout", Icon: FaSignOutAlt, color: "#fb7185" },
//   ];

//   /** Helpers */
//   const open = (key) => {
//     setActive(key);
//     setEditMode(false);
//   };
//   const closePanel = () => {
//     setActive(null);
//     setEditMode(false);
//   };

//   // Safe persist that guarantees nested objects exist before writing
//   const persist = (mutator) => {
//     setState((prev) => {
//       // deep clone then hydrate to ensure shape
//       const base = hydrate(JSON.parse(JSON.stringify(prev)));
//       const next = mutator(base) || base;
//       next.meta = { ...(next.meta || {}), lastSaved: nowLabel() };
//       localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(next));
//       return next;
//     });
//   };

//   /** UI bits */
//   const IconPill = ({ Icon, color, size = 18 }) => (
//     <span
//       style={{
//         display: "inline-grid",
//         placeItems: "center",
//         width: 44,
//         height: 44,
//         borderRadius: 10,
//         background: hexToRgba(color, 0.1),
//         color: color,
//         flexShrink: 0,
//       }}
//       aria-hidden
//     >
//       <Icon size={size} />
//     </span>
//   );
//   const hexToRgba = (hex, alpha = 1) => {
//     const h = (hex || "#2563eb").replace("#", "");
//     const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
//     const r = (bigint >> 16) & 255,
//       g = (bigint >> 8) & 255,
//       b = bigint & 255;
//     return `rgba(${r},${g},${b},${alpha})`;
//   };

//   /** Password change state */
//   const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
//   const [pwError, setPwError] = useState("");
//   const [show, setShow] = useState({ current: false, next: false, confirm: false });
//   const handlePwChange = (e) => {
//     const { name, value } = e.target;
//     setPwForm((f) => ({ ...f, [name]: value }));
//     setPwError("");
//   };
//   const submitPasswordChange = () => {
//     const saved = JSON.parse(localStorage.getItem(TENANT_PASS_KEY) || '{"value":"admin@123"}');
//     const currentSaved = saved?.value || "admin@123";
//     const { current, next, confirm } = pwForm;

//     if (!current || !next || !confirm) return setPwError("All fields are required.");
//     if (current !== currentSaved) return setPwError("Current password is incorrect.");
//     if (next.length < 8) return setPwError("New password must be at least 8 characters.");
//     if (next !== confirm) return setPwError("New password and confirm password do not match.");

//     localStorage.setItem(TENANT_PASS_KEY, JSON.stringify({ value: next }));
//     setPwForm({ current: "", next: "", confirm: "" });
//     setPwError("");
//     setToast({ type: "success", text: "Password changed successfully." });
//   };

//   /** Move-out state */
//   const [moveOut, setMoveOut] = useState({ date: "", reason: "", agree: false });
//   const submitMoveOut = () => {
//     if (!moveOut.date || !moveOut.reason.trim() || !moveOut.agree) {
//       setToast({ type: "error", text: "Please fill all fields and accept the notice policy." });
//       return;
//     }
//     const prev = JSON.parse(localStorage.getItem(MOVEOUT_KEY) || "[]");
//     const item = { id: Date.now(), ...moveOut, createdAt: nowLabel(), status: "Pending" };
//     localStorage.setItem(MOVEOUT_KEY, JSON.stringify([item, ...prev]));
//     setToast({ type: "success", text: "Move-out request sent to management." });
//     setMoveOut({ date: "", reason: "", agree: false });
//   };

//   /** Views */
//   const renderView = (key) => {
//     const Info = ({ children }) => <div className="info-box" style={{ padding: 16 }}>{children}</div>;

//     switch (key) {
//       case "notifications": {
//         // Defensive: always fall back to defaults if missing
//         const n = { ...DEFAULTS.notifications, ...(state.notifications || {}) };
//         n.channels = { ...DEFAULTS.notifications.channels, ...(n.channels || {}) };

//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Notifications & Alerts</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <h5 style={{ margin: 0, marginBottom: 10 }}>Preferences</h5>
//                 <div className="stack-rows">
//                   {[
//                     { key: "allowNotifications", title: "Allow Notifications", desc: "Receive general app activity notifications." },
//                     { key: "allowMessages", title: "Allow Messages", desc: "Get important announcements from hostel." },
//                     { key: "whatsappUpdates", title: "WhatsApp Updates", desc: "Receive selected updates over WhatsApp." },
//                     { key: "monthlyStatementOn1st", title: "Monthly Statement (1st)", desc: "Get a monthly summary by email." },
//                   ].map((row) => (
//                     <div key={row.key} className="row-between row-item">
//                       <div style={{ maxWidth: 640 }}>
//                         <div className="val-strong">{row.title}</div>
//                         <div className="muted small" style={{ marginTop: 6 }}>{row.desc}</div>
//                       </div>
//                       <label className="toggle">
//                         <input
//                           type="checkbox"
//                           checked={!!n[row.key]}
//                           onChange={(e) =>
//                             persist((draft) => {
//                               draft.notifications = { ...DEFAULTS.notifications, ...(draft.notifications || {}) };
//                               draft.notifications[row.key] = e.target.checked;
//                               return draft;
//                             })
//                           }
//                         />
//                         <span className="slider" />
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               </Info>

//               <Info>
//                 <h5 style={{ margin: 0, marginBottom: 10 }}>Channels</h5>
//                 <div className="stack-rows">
//                   {[
//                     { key: "email", title: "Email" },
//                     { key: "sms", title: "SMS" },
//                     { key: "inApp", title: "In-App" },
//                   ].map((c) => (
//                     <div key={c.key} className="row-between row-item">
//                       <div className="val-strong">{c.title}</div>
//                       <label className="toggle">
//                         <input
//                           type="checkbox"
//                           checked={!!n.channels[c.key]}
//                           onChange={(e) =>
//                             persist((draft) => {
//                               draft.notifications = { ...DEFAULTS.notifications, ...(draft.notifications || {}) };
//                               draft.notifications.channels = {
//                                 ...DEFAULTS.notifications.channels,
//                                 ...(draft.notifications.channels || {}),
//                               };
//                               draft.notifications.channels[c.key] = e.target.checked;
//                               return draft;
//                             })
//                           }
//                         />
//                         <span className="slider" />
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "payment": {
//         const p = { ...DEFAULTS.payment, ...(state.payment || {}) };
//         const rows = [
//           { title: "Online Payments", enabled: p.allowOnlinePayments, desc: "Pay securely via UPI / card / net-banking." },
//           { title: "Cash Payments", enabled: p.allowCashPayments, desc: "Pay at the hostel office during working hours." },
//           { title: "Partial Payments", enabled: p.allowPartialPayments, desc: "Pay dues in parts before the due date." },
//           { title: "Automated Reminders", enabled: p.automatedPaymentReminders, desc: "Receive due date alerts and confirmations." },
//         ];
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Payment Preferences</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <div className="stack-rows">
//                   {rows.map((row, i) => (
//                     <div key={i} className="row-between row-item">
//                       <div style={{ maxWidth: 560 }}>
//                         <div className="val-strong">{row.title}</div>
//                         <div className="muted small" style={{ marginTop: 6 }}>{row.desc}</div>
//                       </div>
//                       <label className="toggle" aria-disabled="true" title="Set by hostel">
//                         <input type="checkbox" checked={!!row.enabled} />
//                         <span className="slider" />
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="card-note" style={{ marginTop: 12 }}>
//                   Payment methods are configured by hostel management.
//                 </div>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "passwords": {
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Change Password</h4>
//             <div className="panel-scroll">
//               <div className="info-box" style={{ padding: 16 }}>
//                 <div className="muted small" style={{ marginBottom: 10 }}>
//                   Enter your current password and set a new one.
//                 </div>

//                 <PwField
//                   label="Current Password"
//                   name="current"
//                   value={pwForm.current}
//                   onChange={handlePwChange}
//                   visible={show.current}
//                   onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
//                 />
//                 <PwField
//                   label="New Password (min 8 chars)"
//                   name="next"
//                   value={pwForm.next}
//                   onChange={handlePwChange}
//                   visible={show.next}
//                   onToggle={() => setShow((s) => ({ ...s, next: !s.next }))}
//                 />
//                 <PwField
//                   label="Confirm New Password"
//                   name="confirm"
//                   value={pwForm.confirm}
//                   onChange={handlePwChange}
//                   visible={show.confirm}
//                   onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
//                 />

//                 {pwError ? (
//                   <div className="card-note error" style={{ marginTop: 8 }}>
//                     <FaFileAlt /> <strong style={{ marginLeft: 6 }}>Error:</strong> {pwError}
//                   </div>
//                 ) : null}

//                 <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
//                   <button className="btn btn-primary btn-block" onClick={submitPasswordChange}>
//                     <FaSave /> Update Password
//                   </button>
//                   <button
//                     className="btn btn-outline-primary btn-block"
//                     onClick={() => setPwForm({ current: "", next: "", confirm: "" })}
//                   >
//                     <FaTimes /> Clear
//                   </button>
//                 </div>

//                 <div className="muted small" style={{ marginTop: 10 }}>
//                   Demo note: default password is <code>admin@123</code> (stored locally).
//                 </div>
//               </div>
//             </div>
//           </div>
//         );
//       }

//       case "support": {
//         const m = {
//           ...DEFAULTS.support.manager,
//           ...(state.support?.manager || {}),
//         };
//         const chatHours = state.support?.chatHours || DEFAULTS.support.chatHours;

//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Hostel Management Support</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <h5 style={{ marginTop: 0, marginBottom: 10 }}>We’re here to help</h5>
//                 <div className="stack-rows">
//                   <div className="row-between row-item">
//                     <div>
//                       <div className="val-strong">Email</div>
//                       <div className="muted small" style={{ marginTop: 6 }}>{m.email}</div>
//                     </div>
//                     <a className="btn btn-outline-primary" href={`mailto:${m.email}`}>
//                       <FaEnvelope /> Mail Us
//                     </a>
//                   </div>

//                   <div className="row-between row-item">
//                     <div>
//                       <div className="val-strong">Phone</div>
//                       <div className="muted small" style={{ marginTop: 6 }}>{m.phone}</div>
//                     </div>
//                     <a className="btn btn-outline-primary" href={`tel:${m.phone.replace(/\s/g, "")}`}>
//                       <FaPhoneAlt /> Call
//                     </a>
//                   </div>

//                   <div className="row-between row-item">
//                     <div>
//                       <div className="val-strong">Chat</div>
//                       <div className="muted small" style={{ marginTop: 6 }}>
//                         Get quick help from management in chat hours ({chatHours}).
//                       </div>
//                     </div>
//                     <button className="btn btn-primary" onClick={() => setToast({ type: "info", text: "Chat coming soon" })}>
//                       Start Chat
//                     </button>
//                   </div>
//                 </div>

//                 <div className="card-note" style={{ marginTop: 12 }}>
//                   For emergencies, please call the hostel front desk directly.
//                 </div>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "moveout": {
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Send Move-Out Request</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <div className="muted small" style={{ marginBottom: 10 }}>
//                   Submit your preferred move-out date. Management will confirm as per notice policy.
//                 </div>

//                 <label>Preferred Move-Out Date</label>
//                 <input
//                   type="date"
//                   className="form-control mb-2"
//                   value={moveOut.date}
//                   onChange={(e) => setMoveOut((m) => ({ ...m, date: e.target.value }))}
//                 />

//                 <label>Reason</label>
//                 <textarea
//                   className="form-control mb-2"
//                   rows={4}
//                   placeholder="Brief reason (e.g., relocation, end of course)"
//                   value={moveOut.reason}
//                   onChange={(e) => setMoveOut((m) => ({ ...m, reason: e.target.value }))}
//                 />

//                 <div className="form-check mb-2">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     id="agreeNotice"
//                     checked={moveOut.agree}
//                     onChange={(e) => setMoveOut((m) => ({ ...m, agree: e.target.checked }))}
//                   />
//                   <label className="form-check-label" htmlFor="agreeNotice">
//                     I acknowledge the hostel's notice period and handover policy.
//                   </label>
//                 </div>

//                 <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
//                   <button className="btn btn-primary btn-block" onClick={submitMoveOut}>
//                     <FaDoorOpen /> Send Request
//                   </button>
//                   <button
//                     className="btn btn-outline-primary btn-block"
//                     onClick={() => setMoveOut({ date: "", reason: "", agree: false })}
//                   >
//                     <FaTimes /> Clear
//                   </button>
//                 </div>

//                 <div className="muted small" style={{ marginTop: 10 }}>
//                   You’ll receive confirmation and room inspection details from management.
//                 </div>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "privacy": {
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Privacy Policy</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <p className="muted small" style={{ marginTop: 0 }}>
//                   We collect basic details (name, contact, room) to operate your stay. We don’t sell your data.
//                   Limited personnel can access your information to manage services like billing and security.
//                 </p>
//                 <ul className="muted small" style={{ paddingLeft: 18 }}>
//                   <li>What we collect: profile, stay details, payment records.</li>
//                   <li>Why: billing, compliance, safety, service communication.</li>
//                   <li>Retention: for your stay period and as required by law.</li>
//                   <li>Your rights: access, correction, export. Contact Support to request.</li>
//                 </ul>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "terms": {
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Terms & Conditions</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <ul className="muted small" style={{ paddingLeft: 18, marginTop: 0 }}>
//                   <li>Fees are due as per due dates communicated by the hostel.</li>
//                   <li>Notice period applies for move-out; short notice may incur charges.</li>
//                   <li>Residents are responsible for room condition and common-area etiquette.</li>
//                   <li>Prohibited items/activities may lead to disciplinary action.</li>
//                   <li>Policies may update with prior notice.</li>
//                 </ul>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "data": {
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Data Usage</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <div className="stack-rows">
//                   <div>
//                     <div className="val-strong" style={{ marginBottom: 6 }}>Analytics</div>
//                     <div className="muted small">
//                       We use aggregated metrics to improve operations (e.g., payment success rate, occupancy).
//                       Individual identities aren’t shared in reports.
//                     </div>
//                   </div>
//                   <div>
//                     <div className="val-strong" style={{ marginBottom: 6 }}>Third-Party Services</div>
//                     <div className="muted small">
//                       Payment gateways process transactions securely. Only necessary information is shared.
//                     </div>
//                   </div>
//                   <div>
//                     <div className="val-strong" style={{ marginBottom: 6 }}>Access & Portability</div>
//                     <div className="muted small">
//                       You can request a copy of your data or ask for corrections via Support.
//                     </div>
//                   </div>
//                 </div>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       case "logout": {
//         return (
//           <div className="panel-content-col">
//             <h4 className="panel-title">Logout</h4>
//             <div className="panel-scroll">
//               <Info>
//                 <p className="muted small" style={{ marginTop: 0 }}>
//                   For your security, always logout on shared devices.
//                 </p>
//                 <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
//                   <button
//                     className="btn btn-primary btn-block"
//                     onClick={() => {
//                       // Clear your auth tokens here if needed
//                       setToast({ type: "success", text: Navigate('/login') });
//                     }}
//                   >
//                     <FaSignOutAlt /> Logout Now
//                   </button>
//                   <button className="btn btn-outline-primary btn-block" onClick={() => setActive(null)}>
//                     <FaTimes /> Cancel
//                   </button>
//                 </div>
//               </Info>
//             </div>
//           </div>
//         );
//       }

//       default:
//         return null;
//     }
//   };

//   /** Render */
//   return (
//     <div className="page-wrapper">
//       {active && <div className="panel-backdrop" onClick={closePanel} aria-hidden />}
//       <div className="page-content container-fluid">
//         <div className="row">
//             <div className="col-sm-12">
//               <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
//                 <h4 className="page-title">Tenant Settings</h4>
//                 <div>
//                   <ol className="breadcrumb mb-0">
//                     <li className="breadcrumb-item"><Link to="/tenant/dashboard">stayway</Link></li>
//                     <li className="breadcrumb-item active">tenant settings</li>
//                   </ol>
//                 </div>
//               </div>
//             </div>
//         </div>

//         <div className="card glass-card">
//           <div className="card-body">
//             <div className="list-group">
//               {sections.map((s) => (
//                 <button key={s.key} className="list-group-item list-group-item-action d-flex align-items-center" onClick={() => open(s.key)}>
//                   <span className="me-3 icon-wrap">
//                     <IconPill Icon={s.Icon} color={s.color} />
//                   </span>
//                   <span className="label-text">{s.label}</span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Footer */}
//                 <footer className="footer d-print-none mt-5">
//               <div className="container-fluid">
//                 <p className="text-muted mb-0 text-end">
//                   Developed by <span className="fw-bold">Design Career Metrics</span>
//                 </p>
//               </div>
//             </footer>

//         {active && (
//           <aside className="slide-panel" role="dialog" aria-modal="true" aria-label="Tenant section">
//             <div className="card h-100 rounded-0 panel-card">
//               <div className="card-header panel-header">
//                 <button className="btn btn-sm btn-outline-secondary back-btn" onClick={closePanel}>
//                   <FaChevronLeft /> Back
//                 </button>
//                 <h5 className="panel-header-title">{sections.find((s) => s.key === active)?.label}</h5>
//                 <button className="btn btn-sm btn-square" onClick={closePanel} aria-label="Close panel">
//                   <FaTimes />
//                 </button>
//               </div>

//               <div className="card-body panel-body">
//                 {!editMode ? renderView(active) : <div className="muted small">No additional editors for tenant sections.</div>}
//               </div>
//             </div>
//           </aside>
//         )}

//         {toast && (
//           <div
//             className="toast-popup"
//             role="status"
//             aria-live="polite"
//             style={{ background: toast.type === "error" ? "#ef4444" : "#10b981" }}
//           >
//             {toast.text}
//           </div>
//         )}
//       </div>

//       <style>{`
//         :root { --page-bg: #f6f9ff; --card-bg: #ffffff; --text: #0f1724; --muted: #6b7280; --accent: #3b82f6; --glass-shadow: 0 8px 30px rgba(2,6,23,0.06); }
//         :root[data-theme="dark"], :root[data-bs-theme="dark"] { --page-bg: #071027; --card-bg: #0f1724; --text: #e6eef8; --muted: #93a3b8; --accent: #60a5fa; --glass-shadow: 0 14px 40px rgba(2,6,23,0.6); }

//         .page-wrapper { padding: 16px; background: var(--page-bg); min-height: 100vh; color: var(--text); }
//         .page-title { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
//         .glass-card { background: var(--card-bg); border-radius: 14px; box-shadow: var(--glass-shadow); border: none; }

//         .list-group { display: grid; grid-template-columns: 1fr; gap: 10px; }
//         .list-group-item { padding: 12px 14px; border: none; border-radius: 10px; font-weight: 600; background: var(--card-bg); color: var(--text); display: flex; align-items: center; gap: 12px; cursor: pointer; }
//         .list-group-item .label-text { flex: 1; text-align: left; }
//         .icon-wrap { display:inline-flex; align-items:center; }

//         /* Backdrop + lock scroll */
//         .panel-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); z-index: 1999; }
//         body.has-panel { overflow: hidden; touch-action: none; }

//         /* Slide panel */
//         .slide-panel { position: fixed; inset: 0; width: 100%; height: 100%; background: var(--card-bg); z-index: 2000; display: flex; }
//         .panel-card { display:flex; flex-direction: column; width: 100%; height: 100%; border-radius: 0; border-left: none; }
//         .panel-header { position: sticky; top: 0; z-index: 2; display:flex; align-items:center; justify-content: space-between; gap:12px; background: var(--card-bg); border-bottom: 1px solid rgba(0,0,0,0.06); padding: 10px 12px; }
//         :root[data-theme="dark"] .panel-header { border-bottom: 1px solid rgba(255,255,255,0.06); }
//         .panel-header-title { margin: 0; font-size: 16px; text-align: center; flex: 1; }

//         .panel-body { padding: 12px; flex: 1; overflow-y: auto; }

//         .panel-content-col { display: flex; flex-direction: column; min-height: 100%; }
//         .panel-title { margin: 0 0 10px 0; font-size: 18px; }
//         .panel-scroll { flex: 1; overflow: auto; padding-right: 2px; }
//         .panel-actions { padding-top: 10px; }
//         .row-gap { display: grid; grid-template-columns: 1fr; gap: 8px; }

//         .info-box { background: var(--card-bg); border-radius: 12px; padding: 16px; box-shadow: 0 8px 20px rgba(2,6,23,0.04); border: 1px solid rgba(0,0,0,0.04); }
//         :root[data-theme="dark"] .info-box { box-shadow: 0 8px 30px rgba(2,6,23,0.6); border: 1px solid rgba(255,255,255,0.03); background: rgba(255,255,255,0.02); }

//         .stack-rows { display: grid; gap: 12px; }
//         .row-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
//         .row-item { padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.04); }
//         :root[data-theme="dark"] .row-item { border-bottom: 1px solid rgba(255,255,255,0.06); }

//         .muted { color: var(--muted); }
//         .small { font-size: 13px; }
//         .val-strong { font-weight: 700; margin-top: 4px; font-size: 15px; word-break: break-word; }

//         .form-control { background: transparent; border: 1px solid rgba(0,0,0,0.08); color: var(--text); padding: 10px 12px; border-radius: 10px; font-size: 15px; width: 100%; }
//         :root[data-theme="dark"] .form-control { border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02); color: var(--text); }
//         label { font-size: 14px; margin-bottom: 6px; display: block; }

//         .btn { display: inline-flex; gap:8px; align-items:center; justify-content:center; border-radius: 10px; padding: 10px 12px; font-weight: 600; }
//         .btn-block { width: 100%; }
//         .btn-primary { background: var(--accent); color: #fff; border: none; }
//         .btn-outline-primary { border: 1px solid rgba(59,130,246,0.24); color: var(--accent); background: transparent; }
//         .btn-success { background: #10b981; color: #fff; border: none; }
//         .btn-square { background: transparent; border: none; padding: 8px; border-radius: 8px; }

//         .card-note { margin-top: 10px; padding: 10px; background: rgba(0,0,0,0.03); border-radius: 10px; display:flex; gap:8px; align-items:center; color: var(--muted); }
//         .card-note.error { background: rgba(239,68,68,0.1); color: #ef4444; }

//         .toast-popup { position: fixed; bottom: 16px; right: 16px; left: 16px; background: #10b981; color: white; padding: 12px 18px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); z-index: 3000; text-align: center; }

//         /* Toggle */
//         .toggle { display:inline-block; position:relative; width:50px; height:28px; flex-shrink: 0; }
//         .toggle input { opacity:0; width:0; height:0; }
//         .slider { position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background:#e6eef8; transition:.2s; border-radius:999px; border:1px solid rgba(0,0,0,0.06); }
//         .slider:before { content:""; position:absolute; height:20px; width:20px; left:4px; top:4px; background:white; transition:.2s; border-radius:50%; box-shadow:0 1px 3px rgba(0,0,0,0.12); }
//         .toggle input:checked + .slider { background: linear-gradient(90deg, #7c3aed, #8b5cf6); border-color: rgba(0,0,0,0.04); }
//         .toggle input:checked + .slider:before { transform: translateX(22px); }
//         .toggle input:disabled + .slider { opacity: 0.6; cursor: not-allowed; }

//         /* Password input with toggle button */
//         .pw-wrap { position: relative; display: flex; align-items: center; width: 100%; }
//         .pw-wrap .form-control { width: 100%; padding-right: 44px; }
//         .pw-toggle { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); background: transparent; border: none; padding: 6px; border-radius: 8px; color: var(--muted); display: inline-flex; align-items: center; justify-content: center; }
//         .pw-toggle:active { transform: translateY(-50%) scale(0.96); }

//         /* Desktop */
//         @media (min-width: 901px) {
//           .slide-panel { right: 0; left: auto; width: 760px; height: 100%; animation: slideIn .22s cubic-bezier(.2,.9,.2,1) both; border-left: 1px solid rgba(0,0,0,0.06); }
//           .panel-backdrop { background: rgba(0,0,0,0.2); }
//           @keyframes slideIn { from { transform: translateX(12%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
//         }
//       `}</style>
//     </div>
//   );
// }




















import React, { useEffect, useState } from "react";
import {
  FaChevronLeft,
  FaTimes,
  FaSave,
  FaEdit,
  FaRegCopy,
  FaUniversity,
  FaEnvelope,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaFileAlt,
  FaLifeRing,
  FaDoorOpen,
  FaLock,
  FaChartBar,
  FaSignOutAlt,
  FaPhoneAlt,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

/** Local storage keys (tenant) */
const TENANT_STORAGE_KEY = "tenant_settings_v1";
const TENANT_PASS_KEY = "tenant_password_v1"; // demo only
const MOVEOUT_KEY = "tenant_moveout_requests_v1";

/** Defaults for tenant */
const DEFAULTS = {
  notifications: {
    allowNotifications: true,
    allowMessages: true,
    whatsappUpdates: false,
    monthlyStatementOn1st: false,
    notifyOnRentDue: true,
    notifyOnMaintenance: true,
    channels: { email: true, sms: false, inApp: true },
    templates: {
      rentDue: "Dear {name}, your rent for {month} is due on {dueDate}.",
      maintenance: "Maintenance scheduled at {time}. Please vacate the common area.",
    },
  },
  payment: {
    currency: "INR",
    allowOnlinePayments: true,
    allowCashPayments: true,
    allowPartialPayments: true,
    automatedPaymentReminders: true,
  },
  support: {
    manager: { name: "Hostel Support", email: "support@stayway.com", phone: "+91 90000 00000" },
    chatHours: "10:00–18:00",
  },
  meta: { lastSaved: null },
};

const nowLabel = () => new Date().toLocaleString();

/** Reusable compact password field */
function PwField({ label, name, value, onChange, visible, onToggle }) {
  return (
    <div className="field mb-2">
      <label className="field-label">{label}</label>
      <div className="pw-wrap">
        <input
          type={visible ? "text" : "password"}
          className="form-control"
          name={name}
          placeholder={label}
          value={value}
          onChange={onChange}
          autoComplete={name === "current" ? "current-password" : "new-password"}
        />
        <button type="button" className="pw-toggle" onClick={onToggle} aria-label={visible ? "Hide" : "Show"}>
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
}

/** Safely merge saved state with defaults so old localStorage won't break the UI */
function hydrate(saved = {}) {
  const notifications = { ...DEFAULTS.notifications, ...(saved.notifications || {}) };
  notifications.channels = { ...DEFAULTS.notifications.channels, ...(notifications.channels || {}) };
  notifications.templates = { ...DEFAULTS.notifications.templates, ...(notifications.templates || {}) };

  const payment = { ...DEFAULTS.payment, ...(saved.payment || {}) };
  const support = {
    ...DEFAULTS.support,
    ...(saved.support || {}),
    manager: { ...DEFAULTS.support.manager, ...(saved.support?.manager || {}) },
  };

  return {
    ...DEFAULTS,
    ...saved,
    notifications,
    payment,
    support,
    meta: { ...DEFAULTS.meta, ...(saved.meta || {}) },
  };
}

/** Main Component */
export default function TenantSettingsPage() {
  const Navigate = useNavigate();

  // seed demo tenant password
  useEffect(() => {
    const existing = localStorage.getItem(TENANT_PASS_KEY);
    if (!existing) localStorage.setItem(TENANT_PASS_KEY, JSON.stringify({ value: "admin@123" }));
  }, []);

  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(TENANT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : DEFAULTS;
      const merged = hydrate(parsed);
      localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(merged)); // write back hydrated shape
      return merged;
    } catch {
      return DEFAULTS;
    }
  });

  const [active, setActive] = useState(null);
  const [editMode, setEditMode] = useState(false); // structural parity; not used much here
  const [toast, setToast] = useState(null);

  // panel scroll lock
  useEffect(() => {
    if (active) document.body.classList.add("has-panel");
    else document.body.classList.remove("has-panel");
    return () => document.body.classList.remove("has-panel");
  }, [active]);

  // auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  /** Sections (left menu) */
  const sections = [
    { key: "notifications", label: "Notifications & Alerts", Icon: FaEnvelope, color: "#f59e0b" },
    { key: "payment", label: "Payment Preferences", Icon: FaUniversity, color: "#0ea5a4" },
    { key: "passwords", label: "Manage Password", Icon: FaKey, color: "#06b6d4" },
    { key: "support", label: "Hostel Management Support", Icon: FaLifeRing, color: "#3b82f6" },
    { key: "moveout", label: "Send Move-Out Request", Icon: FaDoorOpen, color: "#7c3aed" },
    { key: "privacy", label: "Privacy Policy", Icon: FaLock, color: "#10b981" },
    { key: "terms", label: "Terms & Conditions", Icon: FaFileAlt, color: "#64748b" },
    { key: "data", label: "Data Usage", Icon: FaChartBar, color: "#22c55e" },
    { key: "logout", label: "Logout", Icon: FaSignOutAlt, color: "#fb7185" },
  ];

  /** Helpers */
  const open = (key) => {
    setActive(key);
    setEditMode(false);
  };
  const closePanel = () => {
    setActive(null);
    setEditMode(false);
  };

  // Safe persist that guarantees nested objects exist before writing
  const persist = (mutator) => {
    setState((prev) => {
      // deep clone then hydrate to ensure shape
      const base = hydrate(JSON.parse(JSON.stringify(prev)));
      const next = mutator(base) || base;
      next.meta = { ...(next.meta || {}), lastSaved: nowLabel() };
      localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  /** UI bits */
  const IconPill = ({ Icon, color, size = 18 }) => (
    <span
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: 44,
        height: 44,
        borderRadius: 10,
        background: hexToRgba(color, 0.1),
        color: color,
        flexShrink: 0,
      }}
      aria-hidden
    >
      <Icon size={size} />
    </span>
  );
  const hexToRgba = (hex, alpha = 1) => {
    const h = (hex || "#2563eb").replace("#", "");
    const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    const r = (bigint >> 16) & 255,
      g = (bigint >> 8) & 255,
      b = bigint & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  };

  /** Password change state */
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm((f) => ({ ...f, [name]: value }));
    setPwError("");
  };
  const submitPasswordChange = () => {
    const saved = JSON.parse(localStorage.getItem(TENANT_PASS_KEY) || '{"value":"admin@123"}');
    const currentSaved = saved?.value || "admin@123";
    const { current, next, confirm } = pwForm;

    if (!current || !next || !confirm) return setPwError("All fields are required.");
    if (current !== currentSaved) return setPwError("Current password is incorrect.");
    if (next.length < 8) return setPwError("New password must be at least 8 characters.");
    if (next !== confirm) return setPwError("New password and confirm password do not match.");

    localStorage.setItem(TENANT_PASS_KEY, JSON.stringify({ value: next }));
    setPwForm({ current: "", next: "", confirm: "" });
    setPwError("");
    setToast({ type: "success", text: "Password changed successfully." });
  };

  /** Move-out state */
  const [moveOut, setMoveOut] = useState({ date: "", reason: "", agree: false });
  const submitMoveOut = () => {
    if (!moveOut.date || !moveOut.reason.trim() || !moveOut.agree) {
      setToast({ type: "error", text: "Please fill all fields and accept the notice policy." });
      return;
    }
    const prev = JSON.parse(localStorage.getItem(MOVEOUT_KEY) || "[]");
    const item = { id: Date.now(), ...moveOut, createdAt: nowLabel(), status: "Pending" };
    localStorage.setItem(MOVEOUT_KEY, JSON.stringify([item, ...prev]));
    setToast({ type: "success", text: "Move-out request sent to management." });
    setMoveOut({ date: "", reason: "", agree: false });
  };

  /** Views */
  const renderView = (key) => {
    const Info = ({ children }) => <div className="info-box" style={{ padding: 16 }}>{children}</div>;

    switch (key) {
      case "notifications": {
        // Defensive: always fall back to defaults if missing
        const n = { ...DEFAULTS.notifications, ...(state.notifications || {}) };
        n.channels = { ...DEFAULTS.notifications.channels, ...(n.channels || {}) };

        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Notifications & Alerts</h4>
            <div className="panel-scroll">
              <Info>
                <h5 style={{ margin: 0, marginBottom: 10 }}>Preferences</h5>
                <div className="stack-rows">
                  {[
                    { key: "allowNotifications", title: "Allow Notifications", desc: "Receive general app activity notifications." },
                    { key: "allowMessages", title: "Allow Messages", desc: "Get important announcements from hostel." },
                    { key: "whatsappUpdates", title: "WhatsApp Updates", desc: "Receive selected updates over WhatsApp." },
                    { key: "monthlyStatementOn1st", title: "Monthly Statement (1st)", desc: "Get a monthly summary by email." },
                  ].map((row) => (
                    <div key={row.key} className="row-between row-item">
                      <div style={{ maxWidth: 640 }}>
                        <div className="val-strong">{row.title}</div>
                        <div className="muted small" style={{ marginTop: 6 }}>{row.desc}</div>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={!!n[row.key]}
                          onChange={(e) =>
                            persist((draft) => {
                              draft.notifications = { ...DEFAULTS.notifications, ...(draft.notifications || {}) };
                              draft.notifications[row.key] = e.target.checked;
                              return draft;
                            })
                          }
                        />
                        <span className="slider" />
                      </label>
                    </div>
                  ))}
                </div>
              </Info>

              <Info>
                <h5 style={{ margin: 0, marginBottom: 10 }}>Channels</h5>
                <div className="stack-rows">
                  {[
                    { key: "email", title: "Email" },
                    { key: "sms", title: "SMS" },
                    { key: "inApp", title: "In-App" },
                  ].map((c) => (
                    <div key={c.key} className="row-between row-item">
                      <div className="val-strong">{c.title}</div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={!!n.channels[c.key]}
                          onChange={(e) =>
                            persist((draft) => {
                              draft.notifications = { ...DEFAULTS.notifications, ...(draft.notifications || {}) };
                              draft.notifications.channels = {
                                ...DEFAULTS.notifications.channels,
                                ...(draft.notifications.channels || {}),
                              };
                              draft.notifications.channels[c.key] = e.target.checked;
                              return draft;
                            })
                          }
                        />
                        <span className="slider" />
                      </label>
                    </div>
                  ))}
                </div>
              </Info>
            </div>
          </div>
        );
      }

      case "payment": {
        const p = { ...DEFAULTS.payment, ...(state.payment || {}) };
        const rows = [
          { key: "allowOnlinePayments", title: "Online Payments", desc: "Pay securely via UPI / card / net-banking." },
          { key: "allowCashPayments", title: "Cash Payments", desc: "Pay at the hostel office during working hours." },
          { key: "allowPartialPayments", title: "Partial Payments", desc: "Pay dues in parts before the due date." },
          { key: "automatedPaymentReminders", title: "Automated Reminders", desc: "Receive due date alerts and confirmations." },
        ];
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Payment Preferences</h4>
            <div className="panel-scroll">
              <Info>
                <div className="stack-rows">
                  {rows.map((row) => (
                    <div key={row.key} className="row-between row-item">
                      <div style={{ maxWidth: 560 }}>
                        <div className="val-strong">{row.title}</div>
                        <div className="muted small" style={{ marginTop: 6 }}>{row.desc}</div>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={!!p[row.key]}
                          onChange={(e) =>
                            persist((draft) => {
                              draft.payment = { ...DEFAULTS.payment, ...(draft.payment || {}) };
                              draft.payment[row.key] = e.target.checked;
                              return draft;
                            })
                          }
                        />
                        <span className="slider" />
                      </label>
                    </div>
                  ))}
                </div>
                <div className="card-note" style={{ marginTop: 12 }}>
                  You can adjust your preferences here. Final availability of payment methods depends on hostel configuration.
                </div>
              </Info>
            </div>
          </div>
        );
      }

      case "passwords": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Change Password</h4>
            <div className="panel-scroll">
              <div className="info-box" style={{ padding: 16 }}>
                <div className="muted small" style={{ marginBottom: 10 }}>
                  Enter your current password and set a new one.
                </div>

                <PwField
                  label="Current Password"
                  name="current"
                  value={pwForm.current}
                  onChange={handlePwChange}
                  visible={show.current}
                  onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
                />
                <PwField
                  label="New Password (min 8 chars)"
                  name="next"
                  value={pwForm.next}
                  onChange={handlePwChange}
                  visible={show.next}
                  onToggle={() => setShow((s) => ({ ...s, next: !s.next }))}
                />
                <PwField
                  label="Confirm New Password"
                  name="confirm"
                  value={pwForm.confirm}
                  onChange={handlePwChange}
                  visible={show.confirm}
                  onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
                />

                {pwError ? (
                  <div className="card-note error" style={{ marginTop: 8 }}>
                    <FaFileAlt /> <strong style={{ marginLeft: 6 }}>Error:</strong> {pwError}
                  </div>
                ) : null}

                <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
                  <button className="btn btn-primary btn-block" onClick={submitPasswordChange}>
                    <FaSave /> Update Password
                  </button>
                  <button
                    className="btn btn-outline-primary btn-block"
                    onClick={() => setPwForm({ current: "", next: "", confirm: "" })}
                  >
                    <FaTimes /> Clear
                  </button>
                </div>

                <div className="muted small" style={{ marginTop: 10 }}>
                  Demo note: default password is <code>admin@123</code> (stored locally).
                </div>
              </div>
            </div>
          </div>
        );
      }

      case "support": {
        const m = {
          ...DEFAULTS.support.manager,
          ...(state.support?.manager || {}),
        };
        const chatHours = state.support?.chatHours || DEFAULTS.support.chatHours;

        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Hostel Management Support</h4>
            <div className="panel-scroll">
              <Info>
                <h5 style={{ marginTop: 0, marginBottom: 10 }}>We’re here to help</h5>
                <div className="stack-rows">
                  <div className="row-between row-item">
                    <div>
                      <div className="val-strong">Email</div>
                      <div className="muted small" style={{ marginTop: 6 }}>{m.email}</div>
                    </div>
                    <a className="btn btn-outline-primary" href={`mailto:${m.email}`}>
                      <FaEnvelope /> Mail Us
                    </a>
                  </div>

                  <div className="row-between row-item">
                    <div>
                      <div className="val-strong">Phone</div>
                      <div className="muted small" style={{ marginTop: 6 }}>{m.phone}</div>
                    </div>
                    <a className="btn btn-outline-primary" href={`tel:${m.phone.replace(/\s/g, "")}`}>
                      <FaPhoneAlt /> Call
                    </a>
                  </div>

                  <div className="row-between row-item">
                    <div>
                      <div className="val-strong">Chat</div>
                      <div className="muted small" style={{ marginTop: 6 }}>
                        Get quick help from management in chat hours ({chatHours}).
                      </div>
                    </div>
                    <button className="btn btn-primary" onClick={() => setToast({ type: "info", text: "Chat coming soon" })}>
                      Start Chat
                    </button>
                  </div>
                </div>

                <div className="card-note" style={{ marginTop: 12 }}>
                  For emergencies, please call the hostel front desk directly.
                </div>
              </Info>
            </div>
          </div>
        );
      }

      case "moveout": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Send Move-Out Request</h4>
            <div className="panel-scroll">
              <Info>
                <div className="muted small" style={{ marginBottom: 10 }}>
                  Submit your preferred move-out date. Management will confirm as per notice policy.
                </div>

                <label>Preferred Move-Out Date</label>
                <input
                  type="date"
                  className="form-control mb-2"
                  value={moveOut.date}
                  onChange={(e) => setMoveOut((m) => ({ ...m, date: e.target.value }))}
                />

                <label>Reason</label>
                <textarea
                  className="form-control mb-2"
                  rows={4}
                  placeholder="Brief reason (e.g., relocation, end of course)"
                  value={moveOut.reason}
                  onChange={(e) => setMoveOut((m) => ({ ...m, reason: e.target.value }))}
                />

                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="agreeNotice"
                    checked={moveOut.agree}
                    onChange={(e) => setMoveOut((m) => ({ ...m, agree: e.target.checked }))}
                  />
                  <label className="form-check-label" htmlFor="agreeNotice">
                    I acknowledge the hostel's notice period and handover policy.
                  </label>
                </div>

                <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
                  <button className="btn btn-primary btn-block" onClick={submitMoveOut}>
                    <FaDoorOpen /> Send Request
                  </button>
                  <button
                    className="btn btn-outline-primary btn-block"
                    onClick={() => setMoveOut({ date: "", reason: "", agree: false })}
                  >
                    <FaTimes /> Clear
                  </button>
                </div>

                <div className="muted small" style={{ marginTop: 10 }}>
                  You’ll receive confirmation and room inspection details from management.
                </div>
              </Info>
            </div>
          </div>
        );
      }

      case "privacy": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Privacy Policy</h4>
            <div className="panel-scroll">
              <Info>
                <p className="muted small" style={{ marginTop: 0 }}>
                  We collect basic details (name, contact, room) to operate your stay. We don’t sell your data.
                  Limited personnel can access your information to manage services like billing and security.
                </p>
                <ul className="muted small" style={{ paddingLeft: 18 }}>
                  <li>What we collect: profile, stay details, payment records.</li>
                  <li>Why: billing, compliance, safety, service communication.</li>
                  <li>Retention: for your stay period and as required by law.</li>
                  <li>Your rights: access, correction, export. Contact Support to request.</li>
                </ul>
              </Info>
            </div>
          </div>
        );
      }

      case "terms": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Terms & Conditions</h4>
            <div className="panel-scroll">
              <Info>
                <ul className="muted small" style={{ paddingLeft: 18, marginTop: 0 }}>
                  <li>Fees are due as per due dates communicated by the hostel.</li>
                  <li>Notice period applies for move-out; short notice may incur charges.</li>
                  <li>Residents are responsible for room condition and common-area etiquette.</li>
                  <li>Prohibited items/activities may lead to disciplinary action.</li>
                  <li>Policies may update with prior notice.</li>
                </ul>
              </Info>
            </div>
          </div>
        );
      }

      case "data": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Data Usage</h4>
            <div className="panel-scroll">
              <Info>
                <div className="stack-rows">
                  <div>
                    <div className="val-strong" style={{ marginBottom: 6 }}>Analytics</div>
                    <div className="muted small">
                      We use aggregated metrics to improve operations (e.g., payment success rate, occupancy).
                      Individual identities aren’t shared in reports.
                    </div>
                  </div>
                  <div>
                    <div className="val-strong" style={{ marginBottom: 6 }}>Third-Party Services</div>
                    <div className="muted small">
                      Payment gateways process transactions securely. Only necessary information is shared.
                    </div>
                  </div>
                  <div>
                    <div className="val-strong" style={{ marginBottom: 6 }}>Access & Portability</div>
                    <div className="muted small">
                      You can request a copy of your data or ask for corrections via Support.
                    </div>
                  </div>
                </div>
              </Info>
            </div>
          </div>
        );
      }

      case "logout": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Logout</h4>
            <div className="panel-scroll">
              <Info>
                <p className="muted small" style={{ marginTop: 0 }}>
                  For your security, always logout on shared devices.
                </p>
                <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
                  <button
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      setToast({ type: "success", text: "Logging out..." });
                      Navigate('/login');
                    }}
                  >
                    <FaSignOutAlt /> Logout Now
                  </button>
                  <button className="btn btn-outline-primary btn-block" onClick={() => setActive(null)}>
                    <FaTimes /> Cancel
                  </button>
                </div>
              </Info>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  /** Render */
  return (
    <div className="page-wrapper">
      {active && <div className="panel-backdrop" onClick={closePanel} aria-hidden />}
      <div className="page-content container-fluid">
        <div className="row">
          <div className="col-sm-12">
            <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
              <h4 className="page-title">Tenant Settings</h4>
              <div>
                <ol className="breadcrumb mb-0">
                  <li className="breadcrumb-item"><Link to="/tenant/dashboard">stayway</Link></li>
                  <li className="breadcrumb-item active">tenant settings</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <div className="card glass-card">
          <div className="card-body">
            <div className="list-group">
              {sections.map((s) => (
                <button key={s.key} className="list-group-item list-group-item-action d-flex align-items-center" onClick={() => open(s.key)}>
                  <span className="me-3 icon-wrap">
                    <IconPill Icon={s.Icon} color={s.color} />
                  </span>
                  <span className="label-text">{s.label}</span>
                </button>
              ))}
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

        {active && (
          <aside className="slide-panel" role="dialog" aria-modal="true" aria-label="Tenant section">
            <div className="card h-100 rounded-0 panel-card">
              <div className="card-header panel-header">
                <button className="btn btn-sm btn-outline-secondary back-btn" onClick={closePanel}>
                  <FaChevronLeft /> Back
                </button>
                <h5 className="panel-header-title">{sections.find((s) => s.key === active)?.label}</h5>
                <button className="btn btn-sm btn-square" onClick={closePanel} aria-label="Close panel">
                  <FaTimes />
                </button>
              </div>

              <div className="card-body panel-body">
                {!editMode ? renderView(active) : <div className="muted small">No additional editors for tenant sections.</div>}
              </div>
            </div>
          </aside>
        )}

        {toast && (
          <div
            className="toast-popup"
            role="status"
            aria-live="polite"
            style={{ background: toast.type === "error" ? "#ef4444" : "#10b981" }}
          >
            {toast.text}
          </div>
        )}
      </div>

      <style>{`
        :root { --page-bg: #f6f9ff; --card-bg: #ffffff; --text: #0f1724; --muted: #6b7280; --accent: #3b82f6; --glass-shadow: 0 8px 30px rgba(2,6,23,0.06); }
        :root[data-theme="dark"], :root[data-bs-theme="dark"] { --page-bg: #071027; --card-bg: #0f1724; --text: #e6eef8; --muted: #93a3b8; --accent: #60a5fa; --glass-shadow: 0 14px 40px rgba(2,6,23,0.6); }

        .page-wrapper { padding: 16px; background: var(--page-bg); min-height: 100vh; color: var(--text); }
        .page-title { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
        .glass-card { background: var(--card-bg); border-radius: 14px; box-shadow: var(--glass-shadow); border: none; }

        .list-group { display: grid; grid-template-columns: 1fr; gap: 10px; }
        .list-group-item { padding: 12px 14px; border: none; border-radius: 10px; font-weight: 600; background: var(--card-bg); color: var(--text); display: flex; align-items: center; gap: 12px; cursor: pointer; }
        .list-group-item .label-text { flex: 1; text-align: left; }
        .icon-wrap { display:inline-flex; align-items:center; }

        /* Backdrop + lock scroll */
        .panel-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); z-index: 1999; }
        body.has-panel { overflow: hidden; touch-action: none; }

        /* Slide panel */
        .slide-panel { position: fixed; inset: 0; width: 100%; height: 100%; background: var(--card-bg); z-index: 2000; display: flex; }
        .panel-card { display:flex; flex-direction: column; width: 100%; height: 100%; border-radius: 0; border-left: none; }
        .panel-header { position: sticky; top: 0; z-index: 2; display:flex; align-items:center; justify-content: space-between; gap:12px; background: var(--card-bg); border-bottom: 1px solid rgba(0,0,0,0.06); padding: 10px 12px; }
        :root[data-theme="dark"] .panel-header { border-bottom: 1px solid rgba(255,255,255,0.06); }
        .panel-header-title { margin: 0; font-size: 16px; text-align: center; flex: 1; }

        .panel-body { padding: 12px; flex: 1; overflow-y: auto; }

        .panel-content-col { display: flex; flex-direction: column; min-height: 100%; }
        .panel-title { margin: 0 0 10px 0; font-size: 18px; }
        .panel-scroll { flex: 1; overflow: auto; padding-right: 2px; }
        .panel-actions { padding-top: 10px; }
        .row-gap { display: grid; grid-template-columns: 1fr; gap: 8px; }

        .info-box { background: var(--card-bg); border-radius: 12px; padding: 16px; box-shadow: 0 8px 20px rgba(2,6,23,0.04); border: 1px solid rgba(0,0,0,0.04); }
        :root[data-theme="dark"] .info-box { box-shadow: 0 8px 30px rgba(2,6,23,0.6); border: 1px solid rgba(255,255,255,0.03); background: rgba(255,255,255,0.02); }

        .stack-rows { display: grid; gap: 12px; }
        .row-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .row-item { padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.04); }
        :root[data-theme="dark"] .row-item { border-bottom: 1px solid rgba(255,255,255,0.06); }

        .muted { color: var(--muted); }
        .small { font-size: 13px; }
        .val-strong { font-weight: 700; margin-top: 4px; font-size: 15px; word-break: break-word; }

        .form-control { background: transparent; border: 1px solid rgba(0,0,0,0.08); color: var(--text); padding: 10px 12px; border-radius: 10px; font-size: 15px; width: 100%; }
        :root[data-theme="dark"] .form-control { border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02); color: var(--text); }
        label { font-size: 14px; margin-bottom: 6px; display: block; }

        .btn { display: inline-flex; gap:8px; align-items:center; justify-content:center; border-radius: 10px; padding: 10px 12px; font-weight: 600; }
        .btn-block { width: 100%; }
        .btn-primary { background: var(--accent); color: #fff; border: none; }
        .btn-outline-primary { border: 1px solid rgba(59,130,246,0.24); color: var(--accent); background: transparent; }
        .btn-success { background: #10b981; color: #fff; border: none; }
        .btn-square { background: transparent; border: none; padding: 8px; border-radius: 8px; }

        .card-note { margin-top: 10px; padding: 10px; background: rgba(0,0,0,0.03); border-radius: 10px; display:flex; gap:8px; align-items:center; color: var(--muted); }
        .card-note.error { background: rgba(239,68,68,0.1); color: #ef4444; }

        .toast-popup { position: fixed; bottom: 16px; right: 16px; left: 16px; background: #10b981; color: white; padding: 12px 18px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); z-index: 3000; text-align: center; }

        /* Toggle */
        .toggle { display:inline-block; position:relative; width:50px; height:28px; flex-shrink: 0; }
        .toggle input { opacity:0; width:0; height:0; }
        .slider { position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background:#e6eef8; transition:.2s; border-radius:999px; border:1px solid rgba(0,0,0,0.06); }
        .slider:before { content:""; position:absolute; height:20px; width:20px; left:4px; top:4px; background:white; transition:.2s; border-radius:50%; box-shadow:0 1px 3px rgba(0,0,0,0.12); }
        .toggle input:checked + .slider { background: linear-gradient(90deg, #7c3aed, #8b5cf6); border-color: rgba(0,0,0,0.04); }
        .toggle input:checked + .slider:before { transform: translateX(22px); }
        .toggle input:disabled + .slider { opacity: 0.6; cursor: not-allowed; }

        .pw-wrap { position: relative; display: flex; align-items: center; width: 100%; }
        .pw-wrap .form-control { width: 100%; padding-right: 44px; }
        .pw-toggle { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); background: transparent; border: none; padding: 6px; border-radius: 8px; color: var(--muted); display: inline-flex; align-items: center; justify-content: center; }
        .pw-toggle:active { transform: translateY(-50%) scale(0.96); }

        /* Desktop */
        @media (min-width: 901px) {
          .slide-panel { right: 0; left: auto; width: 760px; height: 100%; animation: slideIn .22s cubic-bezier(.2,.9,.2,1) both; border-left: 1px solid rgba(0,0,0,0.06); }
          .panel-backdrop { background: rgba(0,0,0,0.2); }
          @keyframes slideIn { from { transform: translateX(12%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
        }
      `}</style>
    </div>
  );
}
