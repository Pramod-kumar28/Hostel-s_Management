import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaPhone, FaCheck } from "react-icons/fa";

const RegisterPage = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm: "",
    mobile: "",
    agree: false,
  });

  const onChange = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    console.log("Register:", form);
  };

  return (
    <div className="auth-bg reg-bg">
      <style>{`
        :root{
          --card-bg: rgba(255,255,255,.85);
          --card-text: #0f172a;
          --muted: #6b7280;
          --label: #111827;
          --input-border: #e5e7eb;
          --cta: #2563eb;
          --cta-hover: #1e40af;
          --ring:#2563eb; --ring-2:#22d3ee; --ring-3:#a78bfa;
          --shadow-card: 0 15px 50px rgba(0,0,0,.18);
        }
        @media (prefers-color-scheme: dark){
          :root{
            --card-bg: rgba(15,23,42,.8);
            --card-text: #e5e7eb;
            --muted: #94a3b8;
            --label: #e2e8f0;
            --input-border: #273449;
            --cta: #3b82f6;
            --cta-hover: #1d4ed8;
          }
        }

        /* Background */
        .auth-bg.reg-bg{
          min-height:100vh;
          display:flex;justify-content:center;align-items:center;
          padding:18px;
          position:relative;overflow:auto;
          background:transparent;
        }
        .auth-bg.reg-bg::before{
          content:"";
          position:fixed; inset:0; z-index:-1;
          background:
            radial-gradient(1200px 600px at 15% 10%, rgba(37,99,235,.22), transparent 60%),
            radial-gradient(900px 500px at 85% 90%, rgba(168,85,247,.18), transparent 70%),
            linear-gradient(180deg, rgba(2,6,23,.72), rgba(2,6,23,.72)),
            url("https://alexandro.in/image/hyderabad/HelloWorld-Aadheen/1.jpg");
          background-repeat:no-repeat;
          background-size:cover;
          background-position:center;
        }

        /* Card */
        .auth-card{
          width:100%; max-width:460px;
          background: var(--card-bg);
          color: var(--card-text);
          border-radius: 18px;
          overflow:hidden;
          box-shadow: var(--shadow-card);
          backdrop-filter: blur(10px) saturate(140%);
          border: 1px solid rgba(255,255,255,.16);
          animation: fadeIn .35s ease-out;
        }
        @keyframes fadeIn{from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)}}

        .auth-card__header{
          background: linear-gradient(180deg, rgba(2,6,23,.75), rgba(2,6,23,.45));
          padding:24px 16px 16px; text-align:center;
        }
        .auth-card__logo{ width:56px; height:56px; margin:0 auto 10px; object-fit:contain; }
        .auth-card__title{ color:#fff; font-size:clamp(18px,2.2vw,22px); font-weight:800; margin:0; }
        .auth-card__subtitle{ color:#cbd5e1; font-size:clamp(13px,1.8vw,14px); margin:4px 0 0; }

        /* Form */
        .auth-form{ padding:20px; }
        .auth-label{ display:block; font-weight:700; font-size:13px; margin-bottom:6px; color:var(--label); }

        .input-wrap{
          display:flex; align-items:center; gap:10px;
          border:1px solid var(--input-border);
          border-radius:14px;
          background: rgba(255,255,255,.9);
          padding:12px 14px; margin-bottom:14px;
        }
        @media(prefers-color-scheme:dark){
          .input-wrap{ background:rgba(30,41,59,.7);}
        }
        .input-icon{ color:#7c8aa0; font-size:14px; }
        .form-control{ flex:1; border:none; outline:none; font-size:14px; background:transparent; color:var(--card-text); }
        .form-control::placeholder{ color:#9aa3af; }

        /* CTA */
        .auth-btn.primary{
          width:100%; background:var(--cta); color:#fff; border:none;
          border-radius:14px; padding:13px 16px; font-weight:800; font-size:15px; cursor:pointer;
          transition: background .2s ease;
        }
        .auth-btn.primary:hover{ background:var(--cta-hover); }

        /* Agree */
        .agree-row{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin:12px 0 6px; }
        .muted{ color:var(--muted); font-size:13px; }
        .link{ color:var(--cta); font-weight:700; text-decoration:none; }
        .link:hover{ text-decoration:underline; }

        /* Responsive */
        @media(max-width:768px){
          .auth-card{ max-width:90%; }
        }
        @media(max-width:480px){
          .auth-bg.reg-bg{ padding:12px; }
          .auth-card{ max-width:100%; border-radius:14px; }
          .auth-card__header{ padding:18px 12px; }
          .auth-form{ padding:16px; }
        }
      `}</style>

      <div className="auth-card">
        <div className="auth-card__header">
          <img src="assets/images/logo-sdm.png" alt="logo" className="auth-card__logo" />
          <h5 className="auth-card__title">Create an account</h5>
          <p className="auth-card__subtitle">Enter your details to start using Stayway.</p>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          {/* Username */}
          <label className="auth-label" htmlFor="username">Username</label>
          <div className="input-wrap">
            <span className="input-icon"><FaUser /></span>
            <input id="username" name="username" className="form-control" placeholder="Enter username" value={form.username} onChange={onChange} />
          </div>

          {/* Email */}
          <label className="auth-label" htmlFor="email">Email</label>
          <div className="input-wrap">
            <span className="input-icon"><FaEnvelope /></span>
            <input id="email" name="email" type="email" className="form-control" placeholder="Enter email" value={form.email} onChange={onChange} />
          </div>

          {/* Password */}
          <label className="auth-label" htmlFor="password">Password</label>
          <div className="input-wrap">
            <span className="input-icon"><FaLock /></span>
            <input id="password" name="password" type="password" className="form-control" placeholder="Enter password" value={form.password} onChange={onChange} />
          </div>

          {/* Confirm Password */}
          <label className="auth-label" htmlFor="confirm">Confirm Password</label>
          <div className="input-wrap">
            <span className="input-icon"><FaLock /></span>
            <input id="confirm" name="confirm" type="password" className="form-control" placeholder="Confirm password" value={form.confirm} onChange={onChange} />
          </div>

          {/* Mobile */}
          <label className="auth-label" htmlFor="mobile">Mobile Number</label>
          <div className="input-wrap">
            <span className="input-icon"><FaPhone /></span>
            <input id="mobile" name="mobile" className="form-control" placeholder="Enter mobile number" value={form.mobile} onChange={onChange} inputMode="tel" />
          </div>

          {/* Agree */}
          <div className="agree-row">
            <label>
              <input type="checkbox" name="agree" checked={form.agree} onChange={onChange} style={{ marginRight: 6 }} />
              I agree to the <Link to="#" className="link">Terms of Use</Link>
            </label>
            {form.agree && <FaCheck color="#16a34a" title="Agreed" />}
          </div>

          <button className="auth-btn primary" type="submit" disabled={!form.agree}>
            Register
          </button>

          <p className="muted" style={{ textAlign: "center", marginTop: 14 }}>
            Already have an account? <Link to="/login" className="link">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
