// src/authentication/LoginPage.jsx
// Sky attractions + cityscape mode
// Topbar removed; balloons removed; mobile fonts reduced; scrollbar fix applied.

import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function LoginPage() {
  const navigate = useNavigate();

  const EyeIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.2" strokeWidth="1.8" />
    </svg>
  );
  const EyeOffIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M3 3l18 18" strokeWidth="1.8" />
      <path d="M10.6 5.1A12 12 0 0 1 12 5c7 0 11 7 11 7a19.6 19.6 0 0 1-3.4 4.4" strokeWidth="1.8" />
      <path d="M6.2 6.2C3.6 7.9 2 12 2 12s4 7 11 7c1.2 0 2.3-.2 3.3-.6" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.2" strokeWidth="1.8" />
    </svg>
  );

  return (
    <div className="login-page-advanced">
      <style>{`
        /* Load Manrope font */
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;800&display=swap');

        /* ---- Global reset & scrollbar fix ---- */
        html, body, #root { height:100%; margin:0; padding:0; overflow-x:hidden; }
        *{ box-sizing:border-box; }

        :root{
          --accent:#2b7df5;
          --accent-2:#6b4bff;
          --card-bg:rgba(255,255,255,0.98);
          --muted:#6b7280;
          --danger:#ef4444;
          --radius-lg:20px;
        }

        .login-page-advanced{
          position:relative;min-height:100dvh;display:flex;flex-direction:column;
          font-family:Manrope,Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial;
          background:linear-gradient(180deg,#eaf3ff 0%,#d7e9ff 60%,#edf3ff 100%);
          color:#0a1630;overflow-x:hidden;
        }

        /* ---- Sky + cityscape ---- */
        .bg-container{position:absolute;inset:0;z-index:0;width:100%;height:100%;}
        .bg-image{display:none;} /* keep nodes but hide photos in this illustrated mode */
        .bg-gradient{position:absolute;inset:0;
          background:
            radial-gradient(1000px 500px at 85% 10%, rgba(255,216,140,.55) 0%, rgba(255,216,140,0) 70%),
            linear-gradient(180deg,rgba(233,244,255,.9),rgba(230,242,255,.6) 45%,rgba(236,244,255,.9) 100%);
        }
        .bg-container::before{
          content:"";position:absolute;right:6vw;top:5vh;width:320px;height:320px;border-radius:50%;
          background:radial-gradient(circle at 50% 50%, #ffe39a 0%, rgba(255,227,154,.8) 35%, rgba(255,227,154,0) 70%);
          filter:blur(1px);opacity:.9;
        }
        .bg-overlay{position:absolute;inset:auto 0 0 0;height:38vh;z-index:1;pointer-events:none;}
        .bg-overlay::before,
        .bg-overlay::after{
          content:"";position:absolute;left:0;right:0;height:44%;bottom:10%;
          background:
            linear-gradient(180deg,rgba(173,197,222,0),rgba(173,197,222,0)) no-repeat,
            repeating-linear-gradient(to right,
              rgba(166,187,210,.7) 0 80px,
              rgba(166,187,210,.7) 80px 100px) bottom/100% 100%;
          opacity:.45;transform:skewY(0.8deg) translateY(10px);
          mask:linear-gradient(180deg,black 0%,transparent 100%);
        }
        .bg-overlay::after{
          height:64%;bottom:0;
          background:
            linear-gradient(180deg,rgba(152,180,207,0),rgba(152,180,207,0)) no-repeat,
            repeating-linear-gradient(to right,
              rgba(142,169,197,.8) 0 60px,
              rgba(142,169,197,.8) 60px 86px) bottom/100% 100%;
          opacity:.6;transform:skewY(1.2deg);filter:blur(0.6px);
        }

        /* ---- Clouds ---- */
        @keyframes cloud-drift{ from{ transform: translateX(-10vw);} to{ transform: translateX(110vw);} }
        .cloud{ position:absolute; top:12vh; left:-10vw; width:26vmax; height:10vmax; z-index:1; opacity:.7;
          background:
            radial-gradient(closest-side, #fff 60%, rgba(255,255,255,0) 61%) 20% 60%/45% 70% no-repeat,
            radial-gradient(closest-side, #fff 60%, rgba(255,255,255,0) 61%) 45% 40%/42% 80% no-repeat,
            radial-gradient(closest-side, #fff 60%, rgba(255,255,255,0) 61%) 68% 60%/48% 76% no-repeat;
          filter:blur(0.5px);
          animation: cloud-drift 38s linear infinite;
        }
        .cloud.c2{ top:18vh; animation-duration:46s; opacity:.6; transform:scale(1.1); }
        .cloud.c3{ top:8vh;  animation-duration:54s; opacity:.5; transform:scale(.9); }

        /* ---- Light beams ---- */
        .light-beam{position:absolute;width:2px;height:150px;background:linear-gradient(to bottom,transparent,rgba(255,255,255,0.2),transparent);
          animation:beamMove 8s linear infinite;opacity:.25;z-index:1}
        @keyframes beamMove{0%{transform:translateY(-150px) rotate(15deg)}100%{transform:translateY(100vh) rotate(15deg)}}

        /* ---- Layout ---- */
        .hero-inner{
          position:relative;z-index:10;display:grid;grid-template-columns:1fr 480px;gap:44px;align-items:center;
          max-width:1250px;margin:80px auto 64px;padding:0 24px;width:100%;
        }
        .headline{color:#0a1630;padding-right:8px;text-align:left}
        .eyebrow{display:inline-block;background:rgba(255,255,255,.8);color:#0a1630;padding:8px 12px;border-radius:999px;font-weight:700;margin-bottom:18px;text-transform:uppercase;font-size:.85rem;box-shadow:0 4px 18px rgba(90,120,170,.18)}
        .title{font-size:44px;font-weight:900;margin:6px 0;color:transparent;background:linear-gradient(90deg,#102037,#1a3262,#274a9a 70%,#416fe0);-webkit-background-clip:text;background-clip:text;line-height:1.02}
        .tight{display:block;font-size:48px;margin-top:6px;color:transparent;background:linear-gradient(90deg,#416fe0,#6b8cff 60%,#9ab5ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
        .subtitle{margin-top:16px;color:#263b66;max-width:62ch;font-size:16px;opacity:.9}

        /* ---- Card (form) ---- */
        .card{background:var(--card-bg);border-radius:var(--radius-lg);padding:30px;box-shadow:0 30px 60px rgba(3,6,30,0.18);border:1px solid rgba(11,14,30,0.06);color:#071033;display:flex;flex-direction:column;width:100%}
        .card h3{margin:0 0 6px 0;font-size:20px;font-weight:800}
        .lead{color:var(--muted);margin-bottom:14px}
        .field{margin-bottom:12px}
        .label{display:block;margin-bottom:8px;font-weight:700;color:#0b1330}
        .control{position:relative;display:flex;align-items:center}
        .input{width:100%;padding:12px 44px;border-radius:10px;border:1px solid rgba(11,19,40,0.08);background:#fff;font-size:15px;outline:none;transition:box-shadow .12s ease,border-color .12s ease}
        .input:focus{box-shadow:0 10px 30px rgba(43,125,245,0.12);border-color:rgba(43,125,245,0.9)}
        .icon-left{position:absolute;left:12px;color:var(--muted);display:flex;align-items:center;pointer-events:none}
        .icon-right{position:absolute;right:8px;display:flex;align-items:center;background:transparent;border:none;padding:8px;cursor:pointer;border-radius:8px}
        .row-between{display:flex;justify-content:space-between;align-items:center;margin-top:8px}
        .remember{display:flex;gap:8px;align-items:center;color:var(--muted);font-weight:600}
        .cb{width:16px;height:16px}
        .forgot{color:var(--accent-2);text-decoration:none;font-weight:700}
        .btn{width:100%;padding:12px 14px;border-radius:12px;border:none;background:linear-gradient(90deg,var(--accent),var(--accent-2));color:white;font-weight:800;margin-top:12px;cursor:pointer}
        .btn:disabled{opacity:.6}
        .btn-outline{background:transparent;border:2px solid rgba(43,125,245,.92);color:#071033;font-weight:800;margin-top:8px}
        .inline-or{text-align:center;margin:12px 0;display:flex;justify-content:center}
        .or-text{background:transparent;color:var(--muted);padding:6px 12px;border-radius:999px;font-weight:700}
        .divider{text-align:center;margin-top:14px;color:var(--muted)}
        .link{color:var(--accent-2);font-weight:700}

        /* Hide any leftover decorative SVGs */
        .floating-element{display:none}

        /* ---- Responsive (reduced fonts & tighter spacing) ---- */
        @media (max-width:1060px){
          .hero-inner{grid-template-columns:1fr;padding:0 16px;margin-top:80px;text-align:center;gap:24px}
          .headline{text-align:center}
          .card{max-width:700px;margin:0 auto}
          .title{font-size:36px}.tight{font-size:40px}
          .light-beam,.cloud{display:none}
        }
        @media (max-width:768px){
          .hero-inner{margin-top:70px}
          .eyebrow{font-size:.78rem;padding:6px 10px}
          .title{font-size:30px}
          .tight{font-size:34px}
          .subtitle{font-size:14px}
          .card h3{font-size:18px}
          .input{font-size:14px}
          .btn{font-size:14px}
        }
        @media (max-width:520px){
          .card{padding:16px}
          .title{font-size:24px}
          .tight{font-size:26px}
          .subtitle{font-size:13px}
          .label{font-size:12px}
          .input{font-size:13.5px;padding:11px 40px}
          .btn{font-size:13.5px;padding:11px 12px}
          .or-text{font-size:12.5px}
          .divider{font-size:12.5px}
        }
        @media (max-width:380px){
          .hero-inner{margin-top:60px}
          .title{font-size:20px}
          .tight{font-size:22px}
          .subtitle{font-size:12px}
          .card{padding:14px}
          .input{font-size:13px;padding:10px 38px}
          .btn{font-size:13px;padding:10px 12px}
          .label{font-size:11.5px}
        }
      `}</style>

      {/* Background (pure CSS) */}
      <div className="bg-container">
        <img src="https://images.unsplash.com/photo-1555854871-d12b6f1be55b?auto=format&fit=crop&w=2069&q=80" alt="" className="bg-image" />
        <img src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=2074&q=80" alt="" className="bg-image" />
        <div className="bg-gradient"></div>

        {/* beams */}
        <div className="light-beam" style={{left: '15%', animationDelay: '0s'}} />
        <div className="light-beam" style={{left: '35%', animationDelay: '2s'}} />
        <div className="light-beam" style={{left: '65%', animationDelay: '4s'}} />
        <div className="light-beam" style={{left: '85%', animationDelay: '6s'}} />

        {/* city silhouettes */}
        <div className="bg-overlay"></div>

        {/* clouds only (balloons removed) */}
        <div className="cloud c1"></div>
        <div className="cloud c2"></div>
        <div className="cloud c3"></div>
      </div>

      {/* subtle particle overlay */}
      <SubtleAnimationOverlay />

      {/* Hero + form */}
      <main className="hero-inner">
        <section className="headline">
          <span className="eyebrow">🏠 Built for PGs & Hostels</span>
          <h1 className="title">THE ALL-IN-ONE <span className="tight">STAY MANAGEMENT</span></h1>
          <p className="subtitle">Bookings, payments and notices — streamlined. Manage rooms, tenants and reports from a single dashboard.</p>
        </section>

        <LoginForm EyeIcon={EyeIcon} EyeOffIcon={EyeOffIcon} navigate={navigate} />
      </main>
    </div>
  );
}

/* Subtle Animation Overlay */
function SubtleAnimationOverlay() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.speedY = Math.random() * 0.3 - 0.15;
        this.alpha = Math.random() * 0.3 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
        }
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    const particleCount = Math.min(40, Math.floor((canvas.width * canvas.height) / 20000));
    for (let i = 0; i < particleCount; i++) particles.push(new Particle());

    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.03 * (1 - distance / 100)})`;
            ctx.lineWidth = 0.3;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        opacity: 0.35,
        pointerEvents: 'none' // prevent capturing scroll/taps; avoids odd inner scrollbars
      }}
    />
  );
}

/* LoginForm (unchanged functionality) */
function LoginForm({ EyeIcon, EyeOffIcon, navigate }) {
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const [serverError, setServerError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const submitButtonRef = useRef(null);

  function validate() {
    const errs = {};
    if (!form.email) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email";
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 4) errs.password = "Password must be at least 4 characters";
    return errs;
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setValidationErrors((v) => ({ ...v, [name]: undefined }));
    setServerError("");
    setFieldError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setFieldError("");
    const errs = validate();
    setValidationErrors(errs);
    if (Object.keys(errs).length) {
      setFieldError("Please fix validation errors.");
      return;
    }

    setLoading(true);
    try {
      const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";
      const api = axios.create({
        baseURL: API_BASE,
        headers: { "Content-Type": "application/json" },
        timeout: 0,
      });

      const res = await api.post("/api/v1/auth/login", {
        email: form.email.trim(),
        password: form.password,
      }, { withCredentials: true });

      const data = res.data || {};

      const token =
        data.token ||
        data.accessToken ||
        data.access_token ||
        data.jwt ||
        data.data?.token ||
        data.data?.accessToken ||
        null;

      const headerToken =
        res.headers?.authorization ||
        res.headers?.Authorization ||
        res.headers?.["x-access-token"] ||
        res.headers?.["x-auth-token"] ||
        null;

      const strippedHeaderToken = headerToken ? headerToken.replace(/^Bearer\\s+/i, "") : null;
      const finalToken = token || strippedHeaderToken || null;

      let user = data.user || data.data?.user || null;

      if (!finalToken && !user) {
        try {
          const meRes = await api.get("/api/v1/auth/me", { withCredentials: true });
          user = meRes.data?.user || meRes.data || null;
        } catch (meErr) {
          console.warn("Attempted /me after login but it failed:", meErr?.response?.data || meErr.message);
        }
      }

      if (finalToken) {
        if (form.remember) {
          localStorage.setItem("authToken", finalToken);
          localStorage.setItem("token", finalToken);
        } else {
          sessionStorage.setItem("authToken", finalToken);
          sessionStorage.setItem("token", finalToken);
        }
      }

      if (user) {
        try { localStorage.setItem("user", JSON.stringify(user)); } catch {}
      }

      window.dispatchEvent(new CustomEvent("auth:login", {
        detail: { token: finalToken, user, remember: form.remember }
      }));

      const role = (user && (user.role || user.roles)) || data.role || null;
      const target = roleToRoute(role);
      navigate(target || "/dashboard", { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      if (err.code === "ECONNABORTED") setServerError("Request timed out. Server is slow or unreachable.");
      else if (err.request && !err.response) {
        setServerError("No response from server. Check backend, CORS, or network.");
        console.error("Request object:", err.request);
      } else if (err.response) {
        const status = err.response.status;
        const resp = err.response.data || {};
        if (resp.message) setServerError(resp.message);
        else if (status === 401 || status === 403) setServerError("Invalid credentials.");
        else setServerError("Server returned an error. Check server logs.");
        console.error("Server response data:", resp, "headers:", err.response.headers);
      } else {
        setServerError("An unexpected error occurred. See console for details.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  }

  const disabled = loading || !form.email || !form.password;

  return (
    <form className="card" onSubmit={handleSubmit} ref={submitButtonRef} noValidate>
      <h3>Sign in to your account</h3>
      <p className="lead">Use your email and password to continue.</p>

      <div className="field">
        <label className="label" htmlFor="email">Email</label>
        <div className="control">
          <div className="icon-left" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 8.5v7A2.5 2.5 0 0 0 5.5 18h13A2.5 2.5 0 0 0 21 15.5v-7" strokeWidth="1.6"/><path d="M3 8.5l9 6 9-6" strokeWidth="1.6"/></svg>
          </div>
          <input id="email" name="email" className="input" placeholder="you@example.com" value={form.email} onChange={handleChange} type="email" autoComplete="email" />
        </div>
        {validationErrors.email && <div className="field-error">{validationErrors.email}</div>}
      </div>

      <div className="field">
        <label className="label" htmlFor="password">Password</label>
        <div className="control">
          <div className="icon-left" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="1.6"/><path d="M7 11V8a5 5 0 0 1 10 0v3" strokeWidth="1.6"/></svg>
          </div>
          <input id="password" name="password" className="input" placeholder="Enter your password" value={form.password} onChange={handleChange} type={showPassword ? "text" : "password"} autoComplete="current-password" />
          <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} className="icon-right" onClick={() => setShowPassword(s => !s)}>{showPassword ? EyeOffIcon : EyeIcon}</button>
        </div>
        {validationErrors.password && <div className="field-error">{validationErrors.password}</div>}
      </div>

      <div className="row-between">
        <label className="remember">
          <input type="checkbox" name="remember" className="cb" checked={form.remember} onChange={(e) => setForm(f => ({ ...f, remember: e.target.checked }))} />
          Remember me
        </label>
        <Link to="/forgot" className="forgot">Forgot password?</Link>
      </div>

      {serverError && <div className="field-error" style={{ marginTop: 12 }}>{serverError}</div>}
      {fieldError && !serverError && <div className="field-error" style={{ marginTop: 12 }}>{fieldError}</div>}

      <button className="btn" type="submit" disabled={disabled}>{loading ? "Signing in..." : "Sign in"}</button>

      <div className="inline-or"><span className="or-text">or</span></div>

      <button type="button" className="btn btn-outline" onClick={() => navigate("/LoginWithOTP")}>Sign in with OTP</button>

      <div className="divider">Don't have an account? <Link className="link" to="/register">Sign up</Link></div>
    </form>
  );
}

/* roleToRoute helper */
function roleToRoute(role) {
  if (!role) return "/dashboard";
  const r = role?.toString?.().toUpperCase?.() || "";
  switch (r) {
    case "TENANT": return "/tenant/dashboard";
    case "HOSTEL_ADMIN": return "/admin/dashboard";
    case "SUPER_ADMIN": return "/superadmin/dashboard";
    default: return "/dashboard";
  }
}