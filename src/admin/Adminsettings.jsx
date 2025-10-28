// src/AdminSettingsPage-fixed.jsx
import React, { useState, useEffect } from "react";
import {
  FaChevronLeft,
  FaTimes,
  FaBuilding,
  FaBell,
  FaCog,
  FaShieldAlt,
  FaUsersCog,
  FaRegCopy,
  FaEdit,
  FaUniversity,
  FaEnvelope,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaFileAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const STORAGE_KEY = "admin_settings_layout_v12";
const PASS_KEY = "admin_password_v1";

/* ---------- Options for dropdowns ---------- */
const PROPERTY_TYPES = ["Hostel", "PG", "Co-Living", "Apartment", "Dormitory", "Guest House"];
const TENANT_TYPES = ["Students", "Working Professionals", "Families", "Couples", "Any"];
const PREFERRED_TENANTS = ["Any", "Only Students", "Only Working Professionals", "Only Families", "Only Couples"];

/* ---------- Small, stable password field ---------- */
function PasswordField({ label, name, value, onChange, visible, onToggle }) {
  return (
    <div className="field mb-2">
      <label className="field-label">{label}</label>
      <div className="pw-wrap">
        <input
          type={visible ? "text" : "password"}
          name={name}
          className="form-control"
          placeholder={label}
          value={value}
          onChange={onChange}
          autoComplete={name === "current" ? "current-password" : "new-password"}
        />
        <button
          type="button"
          className="pw-toggle"
          aria-label={visible ? "Hide" : "Show"}
          onClick={onToggle}
        >
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
}

/* ---------- Uniform toggle used in EDIT forms too (no plain checkbox) ---------- */
function EditToggle({ id, label, desc, checked, onChange }) {
  return (
    <div className="row-between row-item" style={{ padding: "8px 0" }}>
      <div style={{ maxWidth: 640 }}>
        <div className="val-strong">{label}</div>
        {desc ? <div className="muted small" style={{ marginTop: 6 }}>{desc}</div> : null}
      </div>
      <label className="toggle" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={!!checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="slider" />
      </label>
    </div>
  );
}

/* ------------------------- DEFAULTS ------------------------- */
const DEFAULTS = {
  property: {
    name: "Stayway Premium Hostel",
    tagline: "Comfortable stays. Happy residents.",
    address: "12 Sunrise Ave, Downtown City, 560001",
    capacity: 120,
    tempTenantService: false,

    // Editable fields
    propertyType: "Hostel",
    availableFor: "Students",
    preferredTenant: "Any",

    rules: ["No loud music after 10 PM", "Guests allowed 8AM–9PM only"],
    branding: { logoUrl: "", color: "#2563eb", domain: "stayway.example" },
    stayingRules: {
      rentAdditionCycle: "1st of month",
      daysInMonth: "As per month",
      dailyCharges: "₹600",
      lockInPeriod: "0 Months",
      noticePeriod: "30",
      agreementDuration: "0",
      checkInTime: "",
      checkOutTime: "",
    },
  },
  payment: {
    currency: "INR",
    bankAccount: "",
    upiId: "",
    receiptPrefix: "SW-",
    gateways: { razorpay: true, paytm: false, offline: true },
    settledDays: 2,
    automatedPaymentReminders: true,
    allowPartialPayments: true,
    allowOnlinePayments: true,
    allowCashPayments: true,
  },
  notifications: {
    allowNotifications: true,
    allowMessage: false,
    whastappUpdates: false,
    automaticReportOn1st: false,
    notifyOnRentDue: true,
    notifyOnMaintenance: true,
    channels: { email: true, sms: false, inApp: true },
    templates: {
      rentDue: "Dear {name}, your rent for {month} is due on {dueDate}.",
      maintenance: "Maintenance scheduled at {time}. Please vacate the common area.",
    },
  },
  users: {
    roles: ["Super Admin", "Admin", "Manager", "Staff"],
    staff: [{ name: "Asha Patel", role: "Manager", email: "manager@stayway.com" }],
    business: {
      name: "",
      email: "manager@stayway.com",
      status: "Active",
      type: "Company",
      businessName: "",
      gst: "",
      cin: "",
    },
    permissions: {
      "Super Admin": { view: true, edit: true, billing: true, manageUsers: true },
      Admin: { view: true, edit: true, billing: true, manageUsers: true },
      Manager: { view: true, edit: true, billing: false, manageUsers: false },
      Staff: { view: true, edit: false, billing: false, manageUsers: false },
    },
  },
  security: {
    twoFactorAuth: true,
    loginAlerts: true,
    passwordPolicy: "Min 8 chars, 1 uppercase, 1 number",
    recommended: [
      "Enforce 2FA for admins",
      "Rotate API keys every 90 days",
      "Enable login alerts for unfamiliar devices",
    ],
  },
  general: {
    timezone: "Asia/Kolkata",
    darkMode: false,
    analytics: { enabled: false, gaId: "" },
    legal: { tncUrl: "", privacyUrl: "" },
  },
  meta: { lastSaved: null },
};

function nowLabel() {
  return new Date().toLocaleString();
}

/* ------------------------- COMPONENT ------------------------- */
export default function AdminSettingsPage() {
  // Seed a demo password if none exists (demo only)
  useEffect(() => {
    const existing = localStorage.getItem(PASS_KEY);
    if (!existing) localStorage.setItem(PASS_KEY, JSON.stringify({ value: "admin@123" }));
  }, []);

  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  });

  const [activeSection, setActiveSection] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState(null);
  const [toast, setToast] = useState(null);

  // Lock background scroll when panel is open (mobile polish)
  useEffect(() => {
    if (activeSection) document.body.classList.add("has-panel");
    else document.body.classList.remove("has-panel");
    return () => document.body.classList.remove("has-panel");
  }, [activeSection]);

  const sections = [
    { key: "property", label: "Property Settings", Icon: FaBuilding, color: "#2563eb" },
    { key: "staying", label: "Staying Rules", Icon: FaBell, color: "#0ea5a4" },
    { key: "users", label: "Management Details", Icon: FaUsersCog, color: "#7c3aed" },
    { key: "payment", label: "Payment & Bank Setup", Icon: FaCog, color: "#0ea5a4" },
    { key: "notifications", label: "Notifications & Alerts", Icon: FaEnvelope, color: "#f59e0b" },
    { key: "security", label: "Security Settings", Icon: FaShieldAlt, color: "#ef4444" },
    { key: "passwords", label: "Manage Password", Icon: FaKey, color: "#06b6d4" },
  ];

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  function cloneSection(key) {
    if (!key) return null;
    if (key === "staying") {
      const cloned = JSON.parse(JSON.stringify(settings.property || {}));
      cloned.stayingRules = cloned.stayingRules || {};
      return cloned;
    }
    const src = settings[key] ?? {};
    const cloned = JSON.parse(JSON.stringify(src));
    if (key === "property") cloned.rules = cloned.rules || [];
    if (key === "payment")
      cloned.gateways = cloned.gateways || { razorpay: false, paytm: false, offline: false };
    if (key === "notifications") {
      cloned.channels = cloned.channels || { email: false, sms: false, inApp: false };
      cloned.templates = cloned.templates || {};
    }
    if (key === "users") {
      cloned.staff = cloned.staff || [];
      cloned.roles = cloned.roles || [];
      cloned.permissions = cloned.permissions || {};
      cloned.business = {
        name: "",
        email: "",
        status: "",
        type: "",
        businessName: "",
        gst: "",
        cin: "",
        ...(cloned.business || {}),
      };
      cloned.roles.forEach((r) => {
        cloned.permissions[r] = cloned.permissions[r] || {
          view: true,
          edit: false,
          billing: false,
          manageUsers: false,
        };
      });
    }
    if (key === "general") cloned.analytics = cloned.analytics || { enabled: false, gaId: "" };
    return cloned;
  }

  const openSection = (key) => {
    setActiveSection(key);
    if (key === "passwords") {
      setEditMode(true); // show form directly
      setDraft({});
      return;
    }
    setEditMode(false);
    setDraft(cloneSection(key));
  };

  const closeSection = () => {
    setActiveSection(null);
    setEditMode(false);
    setDraft(null);
  };

  /* ---------- helper to persist small inline changes ---------- */
  const persist = (mutator) => {
    setSettings((prev) => {
      const next = mutator(JSON.parse(JSON.stringify(prev)));
      next.meta = { ...(next.meta || {}), lastSaved: nowLabel() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  /* ---------- Save / Cancel ---------- */
  const saveEdit = () => {
    if (!activeSection || draft == null) return;

    if (activeSection === "staying") {
      const next = {
        ...settings,
        property: { ...(settings.property || {}), stayingRules: draft.stayingRules || {} },
        meta: { ...(settings.meta || {}), lastSaved: nowLabel() },
      };
      setSettings(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setToast({ type: "success", text: "Staying rules saved!" });
      setEditMode(false);
      setDraft(cloneSection(activeSection));
      return;
    }

    if (activeSection === "notifications") {
      const next = {
        ...settings,
        notifications: { ...(draft || settings.notifications) },
        meta: { ...(settings.meta || {}), lastSaved: nowLabel() },
      };
      setSettings(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setToast({ type: "success", text: "Notification settings saved!" });
      setEditMode(false);
      setDraft(cloneSection(activeSection));
      return;
    }

    if (activeSection === "payment") {
      const next = {
        ...settings,
        payment: { ...(draft || settings.payment) },
        meta: { ...(settings.meta || {}), lastSaved: nowLabel() },
      };
      setSettings(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setToast({ type: "success", text: "Payment settings saved!" });
      setEditMode(false);
      setDraft(cloneSection(activeSection));
      return;
    }

    const next = {
      ...settings,
      [activeSection]: draft,
      meta: { ...(settings.meta || {}), lastSaved: nowLabel() },
    };
    setSettings(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setToast({ type: "success", text: "Settings saved!" });
    setEditMode(false);
    setDraft(cloneSection(activeSection));
  };

  const cancelEdit = () => {
    setDraft(cloneSection(activeSection));
    setEditMode(false);
  };

  /* ------------------------- PASSWORDS: change form only ------------------------- */
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [show, setShow] = useState({ current: false, next: false, confirm: false });

  function handlePasswordChange(e) {
    const { name, value } = e.target;
    setPwForm((f) => ({ ...f, [name]: value }));
    setPwError("");
  }

  function submitPasswordChange() {
    const saved = JSON.parse(localStorage.getItem(PASS_KEY) || '{"value":"admin@123"}');
    const curr = (saved && saved.value) || "admin@123";
    const { current, next, confirm } = pwForm;

    if (!current || !next || !confirm) {
      setPwError("All fields are required.");
      return;
    }
    if (current !== curr) {
      setPwError("Current password is incorrect.");
      return;
    }
    if (next.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (next !== confirm) {
      setPwError("New password and confirm password do not match.");
      return;
    }

    localStorage.setItem(PASS_KEY, JSON.stringify({ value: next }));
    setPwForm({ current: "", next: "", confirm: "" });
    setPwError("");
    setToast({ type: "success", text: "Password changed successfully." });
  }

  /* ------------------------- UTILS ------------------------- */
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

  function hexToRgba(hex, alpha = 1) {
    const h = (hex || "#2563eb").replace("#", "");
    const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  /* ------------------------- RENDER INFO ------------------------- */
  const renderInfo = (key) => {
    const s =
      key === "staying"
        ? { stayingRules: settings.property?.stayingRules || {} }
        : key === "notifications"
        ? settings.notifications
        : key === "payment"
        ? settings.payment
        : key === "security"
        ? settings.security
        : settings[key];
    if (!s && key !== "passwords") return null;

    const InfoWrap = ({ children, style }) => (
      <div className="info-box" style={style}>
        {children}
      </div>
    );

    switch (key) {
      /* USERS */
      case "users": {
        const b = (settings.users && settings.users.business) || {};
        const Row = ({ label, value }) => (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              alignItems: "center",
              padding: "12px 0",
              borderBottom: "1px solid rgba(0,0,0,0.04)",
            }}
          >
            <div className="muted" style={{ fontSize: 14 }}>{label}</div>
            <div style={{ fontWeight: 700, wordBreak: "break-word", textAlign: "right" }}>{value || ""}</div>
          </div>
        );

        return (
          <div className="panel-content-col">
            <div style={{ marginBottom: 8 }}>
              <h4 className="panel-title">Management Details</h4>
            </div>

            <div className="panel-scroll">
              <div className="info-box" style={{ padding: 16 }}>
                <h5 className="mb-1" style={{ marginTop: 0, marginBottom: 8 }}>Business Details</h5>
                <Row label="Name" value={b.name} />
                <Row label="Email" value={b.email} />
                <Row label="Status" value={b.status} />
                <Row label="Type" value={b.type} />
                <Row label="Business Name" value={b.businessName} />
                <Row label="GST" value={b.gst} />
                <Row label="CIN" value={b.cin} />
              </div>
            </div>

            <div className="panel-actions">
              <button
                className="btn btn-primary btn-block"
                onClick={() => {
                  setEditMode(true);
                  setDraft(cloneSection("users"));
                }}
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
        );
      }

      /* PROPERTY */
      case "property":
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Property Settings</h4>

            <div className="panel-scroll">
              <div className="info-box" style={{ padding: 16, marginBottom: 12 }}>
                <h5 className="mb-1" style={{ marginTop: 0 }}>Temporary tenant service</h5>
                <div className="row-between">
                  <div style={{ maxWidth: 560 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>Allow Temporary tenant service</div>
                    <div className="muted small" style={{ marginTop: 6 }}>
                      When enabled, property supports short-term/temporary stays.
                    </div>
                  </div>
                  <label className="toggle" title="Toggle temporary tenant service">
                    <input
                      type="checkbox"
                      checked={!!s.tempTenantService}
                      onChange={(e) =>
                        persist((d) => {
                          d.property = d.property || {};
                          d.property.tempTenantService = e.target.checked;
                          return d;
                        })
                      }
                    />
                    <span className="slider" />
                  </label>
                </div>
              </div>

              <h5 style={{ marginBottom: 10 }}>Property Details</h5>
              <InfoWrap style={{ padding: 16 }}>
                <div className="info-grid">
                  <div>
                    <div className="muted small">Property Name</div>
                    <div className="val-strong">{s.name}</div>
                  </div>
                  <div>
                    <div className="muted small">Property Type</div>
                    <div className="val-strong">{s.propertyType || "—"}</div>
                  </div>
                  <div>
                    <div className="muted small">Available For</div>
                    <div className="val-strong">{s.availableFor || "—"}</div>
                  </div>
                  <div>
                    <div className="muted small">Preferred Tenant</div>
                    <div className="val-strong">{s.preferredTenant || "—"}</div>
                  </div>
                  <div>
                    <div className="muted small">Address</div>
                    <div className="muted small" style={{ marginTop: 6, wordBreak: "break-word" }}>{s.address}</div>
                  </div>
                  <div>
                    <div className="muted small">Capacity</div>
                    <div className="muted small" style={{ marginTop: 6 }}>{s.capacity} residents</div>
                  </div>
                </div>
              </InfoWrap>
            </div>

            <div className="panel-actions row-gap">
              <button
                className="btn btn-outline-primary btn-block"
                onClick={() => setToast({ type: "info", text: "Settings copied to selected properties" })}
              >
                <FaRegCopy /> Copy settings to other properties
              </button>
              <button
                className="btn btn-primary btn-block"
                onClick={() => { setEditMode(true); setDraft(cloneSection("property")); }}
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
        );

      /* STAYING */
      case "staying":
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Renting & Stay Rules</h4>

            <div className="panel-scroll">
              <InfoWrap style={{ padding: 16 }}>
                <div className="info-grid">
                  {[
                    ["Rent Addition Cycle", s.stayingRules?.rentAdditionCycle],
                    ["Days In Month", s.stayingRules?.daysInMonth],
                    ["Daily Charges", s.stayingRules?.dailyCharges],
                    ["Lock-in Period", s.stayingRules?.lockInPeriod],
                    ["Notice Period", s.stayingRules?.noticePeriod],
                    ["Agreement Duration", s.stayingRules?.agreementDuration],
                    ["Check-in Time", s.stayingRules?.checkInTime],
                    ["Check-out Time", s.stayingRules?.checkOutTime],
                  ].map(([label, value], i) => (
                    <React.Fragment key={i}>
                      <div className="muted small">{label}</div>
                      <div className="val-strong">{value || "-"}</div>
                    </React.Fragment>
                  ))}
                </div>
              </InfoWrap>
            </div>

            <div className="panel-actions row-gap">
              <button
                className="btn btn-outline-primary btn-block"
                onClick={() => setToast({ type: "info", text: "Settings copied to selected properties" })}
              >
                <FaRegCopy /> Copy settings to other properties
              </button>
              <button
                className="btn btn-primary btn-block"
                onClick={() => { setEditMode(true); setDraft(cloneSection("staying")); }}
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
        );

      /* PAYMENT (info view toggles now live) */
      case "payment": {
        const source = settings.payment;
        return (
          <InfoWrap style={{ padding: 16 }}>
            <h5 style={{ marginBottom: 10, fontSize: 18 }}>Payment & Bank Setup</h5>

            <div className="stack-rows">
              {[
                {
                  key: "automatedPaymentReminders",
                  title: "Automated Payment Reminders",
                  desc: "When enabled tenant will receive automatic payment/due reminders",
                },
                {
                  key: "allowPartialPayments",
                  title: "Allow Partial Payments",
                  desc: "When enabled tenant can do partial tenant payment over payment link/Tenant App",
                },
                {
                  key: "allowOnlinePayments",
                  title: "Allow Online Payments",
                  desc: "When enabled, tenants can make online payments through RentOk.",
                },
                {
                  key: "allowCashPayments",
                  title: "Allow Cash Payments",
                  desc: "When enabled, tenants can make cash payments through RentOk.",
                },
              ].map((row) => (
                <div key={row.key} className="row-between row-item">
                  <div style={{ maxWidth: 560 }}>
                    <div className="val-strong">{row.title}</div>
                    <div className="muted small" style={{ marginTop: 6 }}>{row.desc}</div>
                  </div>
                  <label className="toggle" title={row.title}>
                    <input
                      type="checkbox"
                      checked={!!source[row.key]}
                      onChange={(e) =>
                        persist((d) => {
                          d.payment = d.payment || {};
                          d.payment[row.key] = e.target.checked;
                          return d;
                        })
                      }
                    />
                    <span className="slider" />
                  </label>
                </div>
              ))}
            </div>

            <div className="card-note" style={{ marginTop: 12 }}>
              <FaUniversity /> <strong style={{ marginLeft: 8 }}>Pro tip:</strong> Enable both gateway and offline payments to give guests multiple options.
            </div>

            <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
              <button
                className="btn btn-outline-primary btn-block"
                onClick={() => setToast({ type: "info", text: "Settings copied to selected properties" })}
              >
                <FaRegCopy /> Copy settings to other properties
              </button>
              <button
                className="btn btn-primary btn-block"
                onClick={() => { setEditMode(true); setDraft(cloneSection("payment")); }}
              >
                <FaEdit /> Edit
              </button>
            </div>
          </InfoWrap>
        );
      }

      /* NOTIFICATIONS (info view toggles now live) */
      case "notifications": {
        const source = settings.notifications;
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">My Notification & Messages</h4>

            <div className="panel-scroll">
              <InfoWrap style={{ padding: 16 }}>
                <h5 style={{ marginTop: 6, marginBottom: 10 }}>Notification Settings</h5>

                <div className="stack-rows">
                  {[
                    {
                      key: "allowNotifications",
                      title: "Allow Notifications",
                      desc: "When enabled receive app activity notifications",
                    },
                    {
                      key: "allowMessage",
                      title: "Allow Message",
                      desc: "When enabled receive important updates and notifications via messages",
                    },
                    {
                      key: "whastappUpdates",
                      title: "Receive Updates on WhatsApp",
                      desc: "When enabled, get activity updates on WhatsApp",
                    },
                    {
                      key: "automaticReportOn1st",
                      title: "Automatic Report on 1st of Month",
                      desc: "When enabled, get reports over mail on 1st of month",
                    },
                  ].map((row) => (
                    <div key={row.key} className="row-between row-item">
                      <div style={{ maxWidth: 640 }}>
                        <div className="val-strong">{row.title}</div>
                        <div className="muted small" style={{ marginTop: 6 }}>{row.desc}</div>
                      </div>

                      <label className="toggle" title={row.title}>
                        <input
                          type="checkbox"
                          checked={!!source[row.key]}
                          onChange={(e) =>
                            persist((d) => {
                              d.notifications = d.notifications || {};
                              d.notifications[row.key] = e.target.checked;
                              return d;
                            })
                          }
                        />
                        <span className="slider" />
                      </label>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 12 }}>
                  <div className="muted small">Note: Toggle these to control tenant-facing and internal channels.</div>
                </div>
              </InfoWrap>
            </div>

            <div className="panel-actions row-gap">
              <button
                className="btn btn-outline-primary btn-block"
                onClick={() => setToast({ type: "info", text: "Settings copied to selected properties" })}
              >
                <FaRegCopy /> Copy settings to other properties
              </button>
              <button
                className="btn btn-primary btn-block"
                onClick={() => { setEditMode(true); setDraft(cloneSection("notifications")); }}
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
        );
      }

      /* SECURITY (info view toggles now live) */
      case "security": {
        const sec = settings.security || {};
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Security Settings</h4>

            <div className="panel-scroll">
              <InfoWrap style={{ padding: 16 }}>
                <h5 style={{ marginTop: 0, marginBottom: 10 }}>Protect your property data</h5>

                <div className="stack-rows">
                  <div className="row-between row-item">
                    <div>
                      <div className="val-strong">Two-Factor Authentication</div>
                      <div className="muted small" style={{ marginTop: 6 }}>When enabled, users must use a second factor to sign in.</div>
                    </div>
                    <label className="toggle" title="Two-Factor Authentication">
                      <input
                        type="checkbox"
                        checked={!!sec.twoFactorAuth}
                        onChange={(e) =>
                          persist((d) => {
                            d.security = d.security || {};
                            d.security.twoFactorAuth = e.target.checked;
                            return d;
                          })
                        }
                      />
                      <span className="slider" />
                    </label>
                  </div>

                  <div className="row-between row-item">
                    <div>
                      <div className="val-strong">Login Alerts</div>
                      <div className="muted small" style={{ marginTop: 6 }}>Get alerted when admins sign in from new devices.</div>
                    </div>
                    <label className="toggle" title="Login Alerts">
                      <input
                        type="checkbox"
                        checked={!!sec.loginAlerts}
                        onChange={(e) =>
                          persist((d) => {
                            d.security = d.security || {};
                            d.security.loginAlerts = e.target.checked;
                            return d;
                          })
                        }
                      />
                      <span className="slider" />
                    </label>
                  </div>

                  <div>
                    <div className="val-strong" style={{ marginBottom: 6 }}>Password Policy</div>
                    <div className="muted small">{sec.passwordPolicy}</div>
                  </div>

                  <div>
                    <div className="val-strong" style={{ marginBottom: 6 }}>Recommendations</div>
                    <ul className="muted small" style={{ paddingLeft: 18 }}>
                      {(sec.recommended || []).map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                </div>
              </InfoWrap>
            </div>

            <div className="panel-actions row-gap">
              <button
                className="btn btn-outline-primary btn-block"
                onClick={() => setToast({ type: "info", text: "Settings copied to selected properties" })}
              >
                <FaRegCopy /> Copy settings to other properties
              </button>
              <button
                className="btn btn-primary btn-block"
                onClick={() => { setEditMode(true); setDraft(cloneSection("security")); }}
              >
                <FaEdit /> Edit
              </button>
            </div>
          </div>
        );
      }

      /* MANAGE PASSWORD (CHANGE ONLY) */
      case "passwords": {
        return (
          <div className="panel-content-col">
            <h4 className="panel-title">Change Password</h4>

            <div className="panel-scroll">
              <div className="info-box" style={{ padding: 16 }}>
                <div className="muted small" style={{ marginBottom: 10 }}>
                  Enter your current password and set a new one.
                </div>

                <PasswordField
                  label="Current Password"
                  name="current"
                  value={pwForm.current}
                  onChange={handlePasswordChange}
                  visible={show.current}
                  onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
                />

                <PasswordField
                  label="New Password (min 8 chars)"
                  name="next"
                  value={pwForm.next}
                  onChange={handlePasswordChange}
                  visible={show.next}
                  onToggle={() => setShow((s) => ({ ...s, next: !s.next }))}
                />

                <PasswordField
                  label="Confirm New Password"
                  name="confirm"
                  value={pwForm.confirm}
                  onChange={handlePasswordChange}
                  visible={show.confirm}
                  onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
                />

                {/* Primary button WITHOUT icon */}
                <div className="panel-actions row-gap" style={{ marginTop: 12 }}>
                  <button className="btn btn-primary btn-block" onClick={submitPasswordChange}>
                    Update Password
                  </button>
                  <button
                    className="btn btn-outline-primary btn-block"
                    onClick={() => setPwForm({ current: "", next: "", confirm: "" })}
                  >
                    <FaTimes /> Clear
                  </button>
                </div>

                {pwError ? (
                  <div className="card-note error" style={{ marginTop: 8 }}>
                    <FaFileAlt /> <strong style={{ marginLeft: 6 }}>Error:</strong> {pwError}
                  </div>
                ) : null}

                <div className="muted small" style={{ marginTop: 10 }}>
                  Demo note: default password is <code>admin@123</code> (stored locally).
                </div>
              </div>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  /* ------------------------- RENDER EDITORS ------------------------- */
  const renderEditorFields = (key) => {
    if (!draft) return null;

    /* helper to ensure current value appears in options even if custom */
    const ensureOpt = (arr, v) => (v && !arr.includes(v) ? [v, ...arr] : arr);

    if (key === "users") {
      const b = draft.business || {};
      const upd = (k, v) => setDraft((d) => ({ ...d, business: { ...(d.business || {}), [k]: v } }));
      return (
        <>
          <label>Name</label>
          <input className="form-control mb-2" value={b.name || ""} onChange={(e) => upd("name", e.target.value)} />
          <label>Email</label>
          <input className="form-control mb-2" value={b.email || ""} onChange={(e) => upd("email", e.target.value)} />
          <label>Status</label>
          <input className="form-control mb-2" value={b.status || ""} onChange={(e) => upd("status", e.target.value)} />
          <label>Type</label>
          <input className="form-control mb-2" value={b.type || ""} onChange={(e) => upd("type", e.target.value)} />
          <label>Business Name</label>
          <input className="form-control mb-2" value={b.businessName || ""} onChange={(e) => upd("businessName", e.target.value)} />
          <label>GST</label>
          <input className="form-control mb-2" value={b.gst || ""} onChange={(e) => upd("gst", e.target.value)} />
          <label>CIN</label>
          <input className="form-control mb-2" value={b.cin || ""} onChange={(e) => upd("cin", e.target.value)} />
        </>
      );
    }

    if (key === "property") {
      const p = draft;
      const PT = ensureOpt(PROPERTY_TYPES, p.propertyType);
      const AF = ensureOpt(TENANT_TYPES, p.availableFor);
      const PF = ensureOpt(PREFERRED_TENANTS, p.preferredTenant);

      return (
        <>
          <EditToggle
            id="tempTenantService_edit"
            label="Temporary tenant service"
            desc="Enable to allow short-term / temporary stays at this property."
            checked={!!p.tempTenantService}
            onChange={(val) => setDraft((d) => ({ ...d, tempTenantService: val }))}
          />

          <label>Name</label>
          <input className="form-control mb-2" value={p.name || ""} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />

          <label>Tagline</label>
          <input className="form-control mb-2" value={p.tagline || ""} onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))} />

          <label>Address</label>
          <input className="form-control mb-2" value={p.address || ""} onChange={(e) => setDraft((d) => ({ ...d, address: e.target.value }))} />

          <label>Capacity</label>
          <input
            type="number"
            className="form-control mb-2"
            value={p.capacity ?? ""}
            onChange={(e) => setDraft((d) => ({ ...d, capacity: Number(e.target.value || 0) }))}
          />

          {/* Dropdowns */}
          <label htmlFor="propertyType">Property Type</label>
          <select
            id="propertyType"
            className="form-control mb-2"
            value={p.propertyType || ""}
            onChange={(e) => setDraft((d) => ({ ...d, propertyType: e.target.value }))}
          >
            {PT.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>

          <label htmlFor="availableFor">Available For (Tenant Type)</label>
          <select
            id="availableFor"
            className="form-control mb-2"
            value={p.availableFor || ""}
            onChange={(e) => setDraft((d) => ({ ...d, availableFor: e.target.value }))}
          >
            {AF.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>

          <label htmlFor="preferredTenant">Preferred Tenant</label>
          <select
            id="preferredTenant"
            className="form-control mb-2"
            value={p.preferredTenant || ""}
            onChange={(e) => setDraft((d) => ({ ...d, preferredTenant: e.target.value }))}
          >
            {PF.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </>
      );
    }

    if (key === "staying") {
      const sr = draft.stayingRules || {};
      const setSR = (k, v) => setDraft((d) => ({ ...d, stayingRules: { ...(d.stayingRules || {}), [k]: v } }));
      return (
        <>
          <label>Rent Addition Cycle</label>
          <input className="form-control mb-2" value={sr.rentAdditionCycle || ""} onChange={(e) => setSR("rentAdditionCycle", e.target.value)} />
          <label>Days In Month</label>
          <input className="form-control mb-2" value={sr.daysInMonth || ""} onChange={(e) => setSR("daysInMonth", e.target.value)} />
          <label>Daily Charges</label>
          <input className="form-control mb-2" value={sr.dailyCharges || ""} onChange={(e) => setSR("dailyCharges", e.target.value)} />
          <label>Lock-in Period</label>
          <input className="form-control mb-2" value={sr.lockInPeriod || ""} onChange={(e) => setSR("lockInPeriod", e.target.value)} />
          <label>Notice Period</label>
          <input className="form-control mb-2" value={sr.noticePeriod || ""} onChange={(e) => setSR("noticePeriod", e.target.value)} />
          <label>Agreement Duration</label>
          <input className="form-control mb-2" value={sr.agreementDuration || ""} onChange={(e) => setSR("agreementDuration", e.target.value)} />
          <label>Check-in Time</label>
          <input className="form-control mb-2" value={sr.checkInTime || ""} onChange={(e) => setSR("checkInTime", e.target.value)} />
          <label>Check-out Time</label>
          <input className="form-control mb-2" value={sr.checkOutTime || ""} onChange={(e) => setSR("checkOutTime", e.target.value)} />
        </>
      );
    }

    if (key === "notifications") {
      return (
        <>
          <EditToggle
            id="allowNotifications_edit"
            label="Allow Notifications"
            desc="Receive app activity notifications."
            checked={!!draft.allowNotifications}
            onChange={(val) => setDraft((d) => ({ ...d, allowNotifications: val }))}
          />
          <EditToggle
            id="allowMessage_edit"
            label="Allow Message"
            desc="Receive important updates and notifications via messages."
            checked={!!draft.allowMessage}
            onChange={(val) => setDraft((d) => ({ ...d, allowMessage: val }))}
          />
          <EditToggle
            id="whastappUpdates_edit"
            label="Receive Updates on WhatsApp"
            desc="Get activity updates on WhatsApp."
            checked={!!draft.whastappUpdates}
            onChange={(val) => setDraft((d) => ({ ...d, whastappUpdates: val }))}
          />
          <EditToggle
            id="automaticReportOn1st_edit"
            label="Automatic Report on 1st of Month"
            desc="Receive monthly reports by email on the 1st."
            checked={!!draft.automaticReportOn1st}
            onChange={(val) => setDraft((d) => ({ ...d, automaticReportOn1st: val }))}
          />
        </>
      );
    }

    if (key === "payment") {
      return (
        <>
          <label>Currency</label>
          <input className="form-control mb-2" value={draft.currency || ""} onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value }))} />

          <label>Settlement days</label>
          <input
            type="number"
            className="form-control mb-2"
            value={draft.settledDays ?? 0}
            onChange={(e) => setDraft((d) => ({ ...d, settledDays: Number(e.target.value || 0) }))}
          />

          <label>Receipt Prefix</label>
          <input
            className="form-control mb-2"
            value={draft.receiptPrefix || ""}
            onChange={(e) => setDraft((d) => ({ ...d, receiptPrefix: e.target.value }))}
          />

          <hr />

          <EditToggle
            id="automatedPaymentReminders_edit"
            label="Automated Payment Reminders"
            desc="Automatically notify tenants about due payments."
            checked={!!draft.automatedPaymentReminders}
            onChange={(val) => setDraft((d) => ({ ...d, automatedPaymentReminders: val }))}
          />
          <EditToggle
            id="allowPartialPayments_edit"
            label="Allow Partial Payments"
            desc="Enable partial payments via link or app."
            checked={!!draft.allowPartialPayments}
            onChange={(val) => setDraft((d) => ({ ...d, allowPartialPayments: val }))}
          />
          <EditToggle
            id="allowOnlinePayments_edit"
            label="Allow Online Payments"
            desc="Tenants can pay online through RentOk."
            checked={!!draft.allowOnlinePayments}
            onChange={(val) => setDraft((d) => ({ ...d, allowOnlinePayments: val }))}
          />
          <EditToggle
            id="allowCashPayments_edit"
            label="Allow Cash Payments"
            desc="Accept cash payments."
            checked={!!draft.allowCashPayments}
            onChange={(val) => setDraft((d) => ({ ...d, allowCashPayments: val }))}
          />
        </>
      );
    }

    if (key === "security") {
      return (
        <>
          <EditToggle
            id="twoFactorAuth_edit"
            label="Two-Factor Authentication"
            desc="Require a second factor for sign-in."
            checked={!!draft.twoFactorAuth}
            onChange={(val) => setDraft((d) => ({ ...d, twoFactorAuth: val }))}
          />
          <EditToggle
            id="loginAlerts_edit"
            label="Login Alerts"
            desc="Alert when admins sign in from new devices."
            checked={!!draft.loginAlerts}
            onChange={(val) => setDraft((d) => ({ ...d, loginAlerts: val }))}
          />

          <label>Password Policy</label>
          <input className="form-control mb-2" value={draft.passwordPolicy || ""} onChange={(e) => setDraft((d) => ({ ...d, passwordPolicy: e.target.value }))} />

          <label>Recommendations (one per line)</label>
          <textarea
            className="form-control mb-2"
            rows={4}
            value={(draft.recommended || []).join("\n")}
            onChange={(e) => {
              const lines = e.target.value
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              setDraft((d) => ({ ...d, recommended: lines }));
            }}
          />
        </>
      );
    }

    return null;
  };

  /* ------------------------- RENDER ------------------------- */
  return (
    <div className="page-wrapper">
      {activeSection && <div className="panel-backdrop" onClick={closeSection} aria-hidden />}
      <div className="page-content container-fluid">
        <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Admin Settings</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item"><Link to="/admin/dashboard">stayway</Link></li>
                    <li className="breadcrumb-item active">Admin settings</li>
                  </ol>
                </div>
              </div>
            </div>
        </div>

        <div className="card glass-card">
          <div className="card-body">
            <div className="list-group">
              {sections.map((s) => (
                <button
                  key={s.key}
                  className="list-group-item list-group-item-action d-flex align-items-center"
                  onClick={() => openSection(s.key)}
                >
                  <span className="me-3 icon-wrap"><IconPill Icon={s.Icon} color={s.color} /></span>
                  <span className="label-text">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {activeSection && (
          <aside className="slide-panel" role="dialog" aria-modal="true" aria-label="Section panel">
            <div className="card h-100 rounded-0 panel-card">
              <div className="card-header panel-header">
                <button className="btn btn-sm btn-outline-secondary back-btn" onClick={closeSection}>
                  <FaChevronLeft /> Back
                </button>
                <h5 className="panel-header-title">
                  {sections.find((s) => s.key === activeSection)?.label}
                </h5>
                <button className="btn btn-sm btn-square" onClick={closeSection} aria-label="Close panel" title="Close">
                  <FaTimes />
                </button>
              </div>

              <div className="card-body panel-body">
                {activeSection === "passwords"
                  ? renderInfo("passwords")
                  : !editMode
                    ? renderInfo(activeSection)
                    : (
                      <div>
                        <h4 className="panel-title">
                          {sections.find((s) => s.key === activeSection)?.label}
                        </h4>
                        <div>{renderEditorFields(activeSection)}</div>
                      </div>
                    )}
              </div>

              {editMode && activeSection !== "passwords" ? (
                <div className="card-footer panel-footer">
                  {/* Primary Save with NO icon */}
                  <button className="btn btn-primary btn-block" onClick={saveEdit}>Save</button>
                  <button className="btn btn-outline-secondary btn-block" onClick={cancelEdit}><FaTimes /> Cancel</button>
                </div>
              ) : null}
            </div>
          </aside>
        )}

        {toast && <div className="toast-popup" role="status" aria-live="polite">{toast.text}</div>}
        <footer className="footer d-print-none mt-5">
              <div className="container-fluid">
                <p className="text-muted mb-0 text-end">
                  Developed by <span className="fw-bold">Design Career Metrics</span>
                </p>
              </div>
            </footer>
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

        /* Slide panel base */
        .slide-panel { position: fixed; inset: 0; width: 100%; height: 100%; background: var(--card-bg); z-index: 2000; display: flex; }
        .panel-card { display:flex; flex-direction: column; width: 100%; height: 100%; border-radius: 0; border-left: none; }
        .panel-header { position: sticky; top: 0; z-index: 2; display:flex; align-items:center; justify-content: space-between; gap:12px; background: var(--card-bg); border-bottom: 1px solid rgba(0,0,0,0.06); padding: 10px 12px; }
        :root[data-theme="dark"] .panel-header { border-bottom: 1px solid rgba(255,255,255,0.06); }
        .panel-header-title { margin: 0; font-size: 16px; text-align: center; flex: 1; }

        .panel-body { padding: 12px; flex: 1; overflow-y: auto; }
        .panel-footer { position: sticky; bottom: 0; background: var(--card-bg); border-top: 1px solid rgba(0,0,0,0.06); padding: 10px 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        :root[data-theme="dark"] .panel-footer { border-top: 1px solid rgba(255,255,255,0.06); }

        .panel-content-col { display: flex; flex-direction: column; min-height: 100%; }
        .panel-title { margin: 0 0 10px 0; font-size: 18px; }
        .panel-scroll { flex: 1; overflow: auto; padding-right: 2px; }
        .panel-actions { padding-top: 10px; }
        .row-gap { display: grid; grid-template-columns: 1fr; gap: 8px; }

        /* Side-by-side for panel actions where needed */
        .panel-actions.row-gap { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @media (max-width: 420px) { .panel-actions.row-gap { grid-template-columns: 1fr; } }

        .info-box { background: var(--card-bg); border-radius: 12px; padding: 16px; box-shadow: 0 8px 20px rgba(2,6,23,0.04); border: 1px solid rgba(0,0,0,0.04); }
        :root[data-theme="dark"] .info-box { box-shadow: 0 8px 30px rgba(2,6,23,0.6); border: 1px solid rgba(255,255,255,0.03); background: rgba(255,255,255,0.02); }

        .info-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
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

        .toast-popup { position: fixed; bottom: 16px; right: 16px; left: 16px; background: #10b981; color: white; padding: 12px 18px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15); animation: fadeInUp .3s ease both; z-index: 3000; text-align: center; }

        /* Toggle */
        .toggle { display:inline-block; position:relative; width:50px; height:28px; flex-shrink: 0; }
        .toggle input { opacity:0; width:0; height:0; }
        .slider { position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background:#e6eef8; transition:.2s; border-radius:999px; border:1px solid rgba(0,0,0,0.06); }
        .slider:before { content:""; position:absolute; height:20px; width:20px; left:4px; top:4px; background:white; transition:.2s; border-radius:50%; box-shadow:0 1px 3px rgba(0,0,0,0.12); }
        .toggle input:checked + .slider { background: linear-gradient(90deg, #7c3aed, #8b5cf6); border-color: rgba(0,0,0,0.04); }
        .toggle input:checked + .slider:before { transform: translateX(22px); }
        .toggle input:disabled + .slider { opacity: 0.6; cursor: not-allowed; }

        /* Password input with toggle button */
        .pw-wrap { position: relative; display: flex; align-items: center; width: 100%; }
        .pw-wrap .form-control { width: 100%; padding-right: 44px; }
        .pw-toggle { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); background: transparent; border: none; padding: 6px; border-radius: 8px; color: var(--muted); display: inline-flex; align-items: center; justify-content: center; }
        .pw-toggle:active { transform: translateY(-50%) scale(0.96); }

        /* Panel width: dock on tablet/desktop (no full screen) */
        @media (min-width: 640px) {
          .slide-panel { left: auto; right: 0; width: 88vw; max-width: 760px; border-left: 1px solid rgba(0,0,0,0.06); }
          .panel-backdrop { background: rgba(0,0,0,0.25); }
        }
        @media (min-width: 900px) {
          .slide-panel { width: 720px; max-width: 720px; }
        }
      `}</style>
      
    </div>
  );
}