// src/authentication/ResetPassword.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

/**
 * Advanced Reset Password (Responsive Edition)
 * - Keeps your image BG + overlay, feature slider, and 2-step form
 * - Fully responsive: fluid type, adaptive paddings, scroll-safe on mobiles
 * - OTP inputs auto-size; left panel heights adapt across breakpoints
 */
export default function ResetPassword() {
  const navigate = useNavigate();

  /* Stepper */
  const [step, setStep] = useState(0);

  /* Mobile & OTP */
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef(Array.from({ length: 6 }, () => React.createRef()));
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  const handleSendOtp = async () => {
    if (!/^\d{10}$/.test(mobile)) {
      shake("#rp-mobile-wrap");
      toast("Enter a valid 10-digit mobile number.", "error");
      return;
    }
    setSendingOtp(true);
    await wait(900);
    setSendingOtp(false);
    setOtpSent(true);
    setResendIn(30);
    toast(`OTP sent to ${formatMobile(mobile)} (demo code: 123456)`, "info");
    requestAnimationFrame(() => otpRefs.current[0].current?.focus());
  };

  useEffect(() => {
    if (!otpSent || resendIn <= 0) return;
    const id = setInterval(() => setResendIn((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [otpSent, resendIn]);

  const handlePasteOtp = (e) => {
    const text = e.clipboardData.getData("text").trim().replace(/\D/g, "");
    if (!text) return;
    const arr = text.slice(0, 6).split("");
    const next = [...otp];
    arr.forEach((d, i) => (next[i] = d));
    setOtp(next);
    const focusIndex = Math.min(arr.length, 5);
    requestAnimationFrame(() => otpRefs.current[focusIndex]?.current?.focus());
    e.preventDefault();
  };

  const handleOtpChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) otpRefs.current[idx + 1].current?.focus();
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1].current?.focus();
    }
    if (e.key === "ArrowLeft" && idx > 0) otpRefs.current[idx - 1].current?.focus();
    if (e.key === "ArrowRight" && idx < 5) otpRefs.current[idx + 1].current?.focus();
  };

  const verifyOtp = async () => {
    if (otp.join("").length < 6) {
      shake("#otp-row");
      toast("Enter the 6-digit OTP.", "error");
      return;
    }
    setVerifying(true);
    await wait(800);
    setVerifying(false);
    if (otp.join("") !== "123456") {
      shake("#otp-row");
      toast("Invalid OTP (hint: 123456).", "error");
      return;
    }
    pulse("#stepper-1");
    setStep(1);
    toast("Mobile verified. Create your new password.", "success");
    requestAnimationFrame(() => document.querySelector("#rp-new")?.focus());
  };

  /* Password & Confirm */
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [caps, setCaps] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const checks = useMemo(
    () => ({
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /\d/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd),
    }),
    [pwd]
  );

  const checklistCount = Object.values(checks).filter(Boolean).length;
  const strength = useMemo(
    () => Math.round((checklistCount / 5) * 100),
    [checklistCount]
  );

  const onSubmit = async (e) => {
    e.preventDefault();
    if (step !== 1) {
      shake("#form-card");
      toast("Please verify your mobile first.", "error");
      return;
    }
    if (strength < 40) {
      shake("#rp-new-wrap");
      toast("Password is too weak. Meet more rules.", "error");
      return;
    }
    if (pwd !== confirm) {
      shake("#rp-confirm-wrap");
      toast("Passwords do not match.", "error");
      return;
    }

    setSubmitting(true);
    await wait(1000);
    setSubmitting(false);
    pulse("#form-card");
    toast("Password updated! Redirecting to sign in…", "success");
    await wait(400);
    navigate("/login");
  };

  /* Left rotating features */
  const slides = [
    {
      img: "data:image/webp;base64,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",
      title: "Instant Notices",
      body: "Broadcast announcements to every tenant—right from your dashboard.",
    },
    {
      img: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1200&auto=format&fit=crop",
      title: "Hassle-free Payments",
      body: "Collect dues, reconcile receipts, and skip spreadsheets forever.",
    },
    {
      img: "https://images.unsplash.com/photo-1556157382-97eda2d62296?q=80&w=1200&auto=format&fit=crop",
      title: "Ticketing & Support",
      body: "Raise, assign, and resolve issues with complete visibility.",
    },
  ];
  const [active, setActive] = useState(0);
  const pauseRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => {
      if (!pauseRef.current) setActive((i) => (i + 1) % slides.length);
    }, 3500);
    return () => clearInterval(id);
  }, [slides.length]);

  return (
    <div className="rp-root">
      <style>{styles}</style>

      {/* Fixed Background image + overlay */}
      <div className="bg-img" aria-hidden />
      <div className="bg-overlay" aria-hidden />

      {/* Top bar */}
      <div className="rp-top">
        <button className="rp-logo" onClick={() => navigate("/")}>
          <span className="rp-logo-mark" aria-hidden>⌂</span>
          <span className="rp-logo-text">Stayway</span>
        </button>

        <div className="rp-top-actions">
          <Link className="rp-top-link" to="/login">Already have an account?</Link>
          <button className="rp-cta" onClick={() => navigate("/login")}>Sign In</button>
        </div>
      </div>

      {/* Main shell */}
      <div className="rp-shell">
        {/* Left: feature slider */}
        <section
          className="left-card"
          onMouseEnter={() => (pauseRef.current = true)}
          onMouseLeave={() => (pauseRef.current = false)}
        >
          <div className="slide-frame">
            {slides.map((s, i) => (
              <figure
                key={i}
                className={`slide ${i === active ? "active" : ""}`}
                aria-hidden={i !== active}
              >
                <img src={s.img} alt="" />
                <figcaption className="cap">
                  <h3 className="cap-title">{s.title}</h3>
                  <p className="cap-body">{s.body}</p>
                </figcaption>
              </figure>
            ))}
            <div className="dots">
              {slides.map((_, i) => (
                <button
                  key={i}
                  className={`dot ${i === active ? "active" : ""}`}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Right: form card */}
        <section id="form-card" className="form-card" aria-live="polite">
          <header className="form-head">
            <h2 id="stepper-0" className={`title ${step === 0 ? "show" : ""}`}>
              Verify your mobile
            </h2>
            <h2 id="stepper-1" className={`title ${step === 1 ? "show" : ""}`}>
              Create a new password
            </h2>

            <ol className="stepper" aria-label="Reset steps">
              <li className={`step ${step >= 0 ? "done" : ""}`}>
                <span className="badge">{step > 0 ? "✓" : "1"}</span>
                <span>Verify</span>
              </li>
              <li className={`step ${step >= 1 ? "done" : ""}`}>
                <span className="badge">{step > 1 ? "✓" : "2"}</span>
                <span>Password</span>
              </li>
            </ol>
          </header>

          {/* Step 0: OTP */}
          {step === 0 && (
            <div className="panel">
              <div id="rp-mobile-wrap" className="field">
                <label className="label" htmlFor="rp-mobile">Mobile Number</label>
                <div className="ctrl pill">
                  <span className="prefix">+91</span>
                  <input
                    id="rp-mobile"
                    className="input"
                    inputMode="numeric"
                    pattern="\\d*"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                  <button
                    type="button"
                    className="btn outline"
                    onClick={handleSendOtp}
                    disabled={sendingOtp || resendIn > 0}
                  >
                    {sendingOtp ? "Sending…" : resendIn > 0 ? `Resend in ${resendIn}s` : "Send OTP"}
                  </button>
                </div>
                <p className="hint">We’ll text you a 6-digit code to verify.</p>
              </div>

              <div
                id="otp-row"
                className={`otp-row ${otpSent ? "enabled" : "disabled"}`}
                onPaste={handlePasteOtp}
              >
                {otp.map((v, i) => (
                  <input
                    key={i}
                    ref={otpRefs.current[i]}
                    className="otp"
                    type="text"
                    inputMode="numeric"
                    pattern="\\d*"
                    maxLength={1}
                    value={v}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    disabled={!otpSent}
                    aria-label={`OTP digit ${i + 1}`}
                  />
                ))}
              </div>

              <div className="actions">
                <button className="btn primary big" onClick={verifyOtp} disabled={!otpSent || verifying}>
                  {verifying ? "Verifying…" : "Verify & Continue"}
                </button>
              </div>
            </div>
          )}

          {/* Step 1: New password */}
          {step === 1 && (
            <form className="panel" onSubmit={onSubmit} noValidate>
              <div id="rp-new-wrap" className="field">
                <label className="label" htmlFor="rp-new">New Password</label>
                <div className="ctrl pill">
                  <input
                    id="rp-new"
                    className="input"
                    type={showPwd ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={pwd}
                    onChange={(e) => setPwd(e.target.value)}
                    onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
                    required
                    aria-describedby="pwd-help"
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={showPwd ? "Hide password" : "Show password"}
                    onClick={() => setShowPwd((v) => !v)}
                    title={showPwd ? "Hide" : "Show"}
                  >
                    {showPwd ? EyeOff : Eye}
                  </button>
                </div>
                {caps && <div className="caps">Caps Lock is ON</div>}

                <div className="meter" aria-hidden>
                  <span
                    style={{ width: `${strength}%` }}
                    className={`bar ${strength < 40 ? "weak" : strength < 80 ? "mid" : "strong"}`}
                  />
                </div>
                <small id="pwd-help" className="hint">Stronger passwords keep your account safer.</small>
              </div>

              

              <div id="rp-confirm-wrap" className="field">
                <label className="label" htmlFor="rp-confirm">Confirm Password</label>
                <div className="ctrl pill">
                  <input
                    id="rp-confirm"
                    className="input"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Repeat new password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    onClick={() => setShowConfirm((v) => !v)}
                    title={showConfirm ? "Hide" : "Show"}
                  >
                    {showConfirm ? EyeOff : Eye}
                  </button>
                </div>
                {confirm && (
                  <div className={`match ${pwd === confirm ? "ok" : "bad"}`} aria-live="polite">
                    {pwd === confirm ? "Passwords match ✓" : "Passwords don’t match"}
                  </div>
                )}
              </div>

              <button className="btn primary big full" type="submit" disabled={submitting}>
                {submitting ? "Updating…" : "Update Password"}
              </button>

              <p className="foot">
                Remember your password?{" "}
                <Link className="link" to="/login">Sign in</Link>
              </p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

/* ============ Presentational helpers ============ */
function Check({ ok, label }) {
  return (
    <li className={`check ${ok ? "ok" : ""}`}>
      <span className="check-icon" aria-hidden>{ok ? "✓" : "•"}</span>
      <span>{label}</span>
    </li>
  );
}

const Eye = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.6"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/>
  </svg>
);
const EyeOff = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.6"/>
    <path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a18.9 18.9 0 0 1-3.2 4.2M6.2 6.2C3.6 7.9 2 12 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6" stroke="currentColor" strokeWidth="1.6"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/>
  </svg>
);

/* ============ Utilities ============ */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const formatMobile = (m) => m.replace(/(\d{5})(\d{5})/, "$1 $2");

function shake(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
  setTimeout(() => el.classList.remove("shake"), 500);
}
function pulse(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove("pulse");
  void el.offsetWidth;
  el.classList.add("pulse");
  setTimeout(() => el.classList.remove("pulse"), 700);
}
function toast(msg, type = "info") {
  const bar = document.createElement("div");
  bar.className = `toast ${type}`;
  bar.textContent = msg;
  document.body.appendChild(bar);
  setTimeout(() => bar.classList.add("show"), 10);
  setTimeout(() => {
    bar.classList.remove("show");
    setTimeout(() => bar.remove(), 300);
  }, 2800);
}

/* ============ CSS (responsive upgrades) ============ */
const styles = `
:root{
  --ink:#0b1220;
  --muted:#64748b;
  --brand:#7c8dfb;
  --brand2:#6ee7f6;
  --card:#ffffff;
  --ring:#e5e7eb;
  --focus:rgba(124,141,251,.28);

  /* Change this to replace the background */
  --bg-url: url('https://zolostays.com/blog/wp-content/uploads/2023/12/Should-I-go-to-hostel-in-college_.jpg');
}

* { box-sizing:border-box; }
html, body, #root { height:100%; }
body { margin:0; color:var(--ink); }

/* Make page scrollable on small screens to avoid content cut-off */
.rp-root{
  min-height:100vh;
  position:relative;
  overflow-y:auto;
  overflow-x:hidden;
  padding-bottom: env(safe-area-inset-bottom);
}

/* Fixed Background image + overlay */
.bg-img{
  position:fixed; inset:0; z-index:0;
  background-image: var(--bg-url);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  filter: saturate(1.05) contrast(1.02);
}
.bg-overlay{
  position:fixed; inset:0; z-index:1;
  background:
    linear-gradient(180deg, rgba(8,11,22,.55), rgba(8,11,22,.65)),
    radial-gradient(1000px 500px at 10% 5%, rgba(124,141,251,.28), transparent 60%),
    radial-gradient(1000px 500px at 90% 95%, rgba(110,231,246,.22), transparent 60%);
  backdrop-filter: blur(2px);
}

/* Top bar */
.rp-top{
  position:relative; z-index:2;
  display:flex; align-items:center; justify-content:space-between;
  padding:16px clamp(14px, 4vw, 28px);
}
.rp-logo{
  display:flex; align-items:center; gap:10px;
  border:none; background:transparent; color:#fff; cursor:pointer;
}
.rp-logo-mark{
  display:inline-grid; place-items:center; width:36px; height:36px; border-radius:10px;
  background:linear-gradient(135deg, var(--brand), var(--brand2));
  color:#0b1020; font-weight:900;
  box-shadow:0 10px 30px rgba(124,141,251,.45);
}
.rp-logo-text{ font-weight:900; font-size:16px; letter-spacing:.3px; color:#fff; }

.rp-top-actions{ display:flex; align-items:center; gap:12px; }
.rp-top-link{ color:#e5e7eb; text-decoration:none; font-weight:700; font-size:13px; }
.rp-cta{
  border:none; background:#0b0e1a; color:#fff; font-weight:900; border-radius:999px;
  padding:10px 16px; cursor:pointer; box-shadow:0 12px 30px rgba(0,0,0,.45);
}

/* Shell */
.rp-shell{
  position:relative; z-index:2;
  max-width:1200px; margin:0 auto; padding:24px clamp(14px, 3.6vw, 20px) 64px;
  display:grid; grid-template-columns: 1.1fr 1fr; gap:28px; align-items:stretch;
}

/* LEFT CARD */
.left-card{
  background:rgba(255,255,255,.08);
  border:1px solid rgba(255,255,255,.22);
  border-radius:26px; padding:16px;
  backdrop-filter: blur(6px);
  box-shadow:0 40px 80px rgba(0,0,0,.45);
  color:#fff;
  display:flex; flex-direction:column;
  min-height: clamp(280px, 34vh, 520px); /* adaptive height */
}
.slide-frame{
  position:relative;
  width:100%;
  height:100%;
  overflow:hidden;
  border-radius:18px;
  background:#0b10203a;
}
.slide{
  position:absolute; inset:0; display:grid; grid-template-rows:1fr auto;
  opacity:0; transform: translateX(24px) scale(.98); transition: opacity .5s, transform .5s;
}
.slide.active{ opacity:1; transform: translateX(0) scale(1); }
.slide img{ width:100%; height:100%; object-fit:cover; display:block; filter:contrast(1.05) saturate(1.05); }
.cap{
  position:absolute; left:14px; right:14px; bottom:14px; color:#fff;
  text-shadow:0 2px 14px rgba(0,0,0,.6);
  padding:18px 14px 10px; border-radius:14px;
  background:linear-gradient(180deg, transparent, rgba(0,0,0,.55));
}
.cap-title{ margin:0 0 4px; font-size:clamp(16px, 2.3vw, 22px); font-weight:900; }
.cap-body{ margin:0; opacity:.95; font-weight:600; font-size:clamp(12px, 1.8vw, 14px); }

.dots{ position:absolute; left:14px; bottom:10px; display:flex; gap:8px; }
.dot{ width:9px; height:9px; border-radius:50%; background:#ffffff90; border:none; cursor:pointer; }
.dot.active{ background:#fff; }

/* Form card (right) */
.form-card{
  background:#ffffff; border-radius:28px; padding:22px 22px 26px;
  box-shadow:0 45px 110px rgba(0,0,0,.55);
}
.form-head{ display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.title{ margin:0; font-size:clamp(18px, 2.6vw, 24px); font-weight:900; letter-spacing:.1px; display:none; }
.title.show{ display:block; }

.stepper{ list-style:none; margin:6px 0 0; padding:0; display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
.step{ display:flex; align-items:center; gap:8px; color:#475569; font-weight:800; font-size:13px; }
.step .badge{
  width:24px; height:24px; border-radius:999px; display:inline-grid; place-items:center;
  background:#eef2ff; color:#4f46e5; font-weight:900; font-size:12px;
}
.step.done .badge{ background: #dcfce7; color:#16a34a; }
.step.done { color:#0f172a; }

.panel{ margin-top:14px; }
.field{ margin-bottom:14px; }
.label{ display:block; font-weight:900; font-size:13px; margin:0 0 8px; color:#111827; }

.ctrl{
  border:1px solid var(--ring); background:#fff; display:flex; align-items:center; gap:10px;
  padding:10px 12px; transition: box-shadow .2s, border-color .2s; position:relative;
}
.pill{ border-radius:999px; }
.ctrl:focus-within{
  border-color:transparent; box-shadow:0 0 0 4px var(--focus), inset 0 0 0 1px #e6e9f2;
}

.input{ border:none; outline:none; flex:1; font-size:14px; background:transparent; color:#111827; min-width:0; }
.input::placeholder{ color:#94a3b8; }

.prefix{
  font-weight:900; color:#111827; background:#f8fafc; border-radius:999px; padding:6px 10px;
  border:1px solid #e5e7eb;
}

.btn{
  border:none; background:#111827; color:#fff; font-weight:900; border-radius:12px;
  padding:10px 14px; cursor:pointer;
}
.btn.outline{ background:#111827; color:#fff; opacity:.92; }
.btn.primary{ background:linear-gradient(135deg, var(--brand), var(--brand2)); color:#0b1020; }
.btn.big{ padding:12px 16px; border-radius:14px; }
.btn.full{ width:100%; }
.btn:disabled{ opacity:.6; cursor:not-allowed; }

.icon-btn{
  border:none; background:transparent; width:34px; height:34px; border-radius:10px;
  display:grid; place-items:center; cursor:pointer; color:#556;
}
.icon-btn:hover{ background:#f1f5f9; }

.hint{ color:#64748b; margin:6px 0 0; font-size:12px; }

.otp-row{ margin:14px 0; display:flex; gap:10px; justify-content:center; flex-wrap:nowrap; }
.otp-row.disabled{ opacity:.5; filter:grayscale(.2); pointer-events:none; }
.otp{
  width: clamp(38px, 7.4vw, 46px);
  height: clamp(44px, 8.2vw, 52px);
  text-align:center; font-size: clamp(18px, 4.2vw, 20px);
  border-radius:12px; border:1px solid var(--ring); outline:none; transition: box-shadow .2s;
}
.otp:focus{ box-shadow:0 0 0 4px var(--focus), inset 0 0 0 1px #e6e9f2; }

.actions{ display:flex; justify-content:flex-end; }

.caps{ margin-top:8px; font-size:12px; font-weight:800; color:#b91c1c; }

.meter{ margin-top:10px; height:8px; background:#e5e7eb; border-radius:999px; overflow:hidden; }
.bar{ display:block; height:100%; transition: width .25s; }
.bar.weak{ background:#ef4444; }
.bar.mid{ background:#f59e0b; }
.bar.strong{ background:#10b981; }

.checklist{ display:grid; grid-template-columns:1fr 1fr; gap:6px 16px; margin:10px 0 16px; padding:0; list-style:none; }
.check{ display:flex; align-items:center; gap:8px; color:#64748b; font-size:13px; }
.check.ok{ color:#0f172a; }
.check-icon{
  width:18px; height:18px; border-radius:6px; background:#f1f5f9; color:#94a3b8; display:inline-grid; place-items:center; font-size:12px;
}
.check.ok .check-icon{ background:#dcfce7; color:#16a34a; }

.match{ margin-top:6px; font-size:12px; font-weight:800; }
.match.ok{ color:#16a34a; }
.match.bad{ color:#b91c1c; }

.link{ color:#4f46e5; font-weight:900; text-decoration:none; }
.link:hover{ text-decoration:underline; }
.foot{ margin-top:10px; text-align:center; color:#64748b; }

/* Animations + Toasts */
.shake{ animation:shake .45s ease; }
@keyframes shake{
  10%,90%{ transform:translateX(-2px); }
  20%,80%{ transform:translateX(4px); }
  30%,50%,70%{ transform:translateX(-6px); }
  40%,60%{ transform:translateX(6px); }
}
.pulse{ animation:pulse .7s ease; }
@keyframes pulse{
  0%{ box-shadow:0 0 0 0 rgba(110,231,246,.45); }
  100%{ box-shadow:0 0 0 22px rgba(110,231,246,0); }
}
.toast{
  position:fixed; left:50%; top:24px; transform:translateX(-50%) translateY(-10px);
  background:#111827; color:#fff; padding:10px 14px; border-radius:12px; font-weight:800;
  box-shadow:0 20px 40px rgba(0,0,0,.45); opacity:0; transition: all .25s ease; z-index:50;
}
.toast.show{ opacity:1; transform:translateX(-50%) translateY(0); }
.toast.info{ background:#0ea5e9; color:#031525; }
.toast.success{ background:#10b981; color:#032016; }
.toast.error{ background:#ef4444; }

/* ========= Responsive breakpoints ========= */

/* Large desktops: tighten gaps a bit */
@media (max-width: 1280px){
  .rp-shell{ gap:24px; }
}

/* Tablets: stack columns */
@media (max-width: 1024px){
  .rp-shell{ grid-template-columns: 1fr; }
  .left-card{ min-height: 360px; }
}

/* Small tablets / landscape phones */
@media (max-width: 768px){
  .rp-top{ padding:14px 16px; }
  .form-card{ border-radius:22px; padding:18px 18px 22px; }
  .left-card{ min-height: 320px; }
  .cap-title{ font-size:clamp(16px, 3.6vw, 20px); }
}

/* Phones */
@media (max-width: 520px){
  .checklist{ grid-template-columns:1fr; }
  .left-card{ min-height: 280px; padding:12px; }
  .otp{ width: clamp(36px, 8.8vw, 42px); height: clamp(42px, 10vw, 50px); }
}

/* Small phones */
@media (max-width: 400px){
  .rp-shell{ padding:18px 12px 44px; }
  .form-head{ gap:10px; }
  .rp-logo-text{ font-size:14px; }
}
`;
