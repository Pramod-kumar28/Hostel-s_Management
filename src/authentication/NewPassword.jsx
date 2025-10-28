
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

export default function NewPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // strength calc
  function passwordStrength(pw) {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 3);
  }
  const score = passwordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!password || !confirm) return setError("Please fill both fields.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 900)); // simulate delay
      setSuccess("Your password has been updated. Redirecting to login...");
      setPassword("");
      setConfirm("");
      setTimeout(() => navigate("/login"), 1600);
    } catch {
      setError("Failed to update password. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hero newpass-bg">
      <style>{`
        :root {
          --brand:#0ea5b1;
          --card-bg: rgba(255,255,255,0.92);
          --dark:#0f172a;
        }
        html,body { margin:0; height:100%; overflow:hidden; font-family:sans-serif; }

        /* Animated background */
        .hero {
          min-height:100vh;
          display:flex;align-items:center;justify-content:center;
          background: url("https://images.unsplash.com/photo-1520986606214-8b456906c813?q=80&w=2000&auto=format&fit=crop") center/cover no-repeat;
          position:relative;overflow:hidden;
        }
        .hero::before{
          content:"";position:absolute;inset:0;z-index:0;
          background: linear-gradient(120deg, rgba(0,0,0,.75), rgba(0,0,0,.6), rgba(0,0,0,.75));
          background-size:400% 400%;
          animation: bgAnim 12s ease-in-out infinite;
        }
        @keyframes bgAnim {
          0%{background-position:0% 50%}
          50%{background-position:100% 50%}
          100%{background-position:0% 50%}
        }

        /* Card */
        .auth-card {
          position:relative;z-index:1;
          width:100%;max-width:420px;
          background:var(--card-bg);
          border-radius:20px;
          backdrop-filter:blur(10px);
          box-shadow:0 20px 50px rgba(0,0,0,.4);
          animation:pop .4s ease-out;
        }
        @keyframes pop {from{transform:translateY(24px);opacity:0;}to{transform:translateY(0);opacity:1;}}

        .auth-card__header {
          background:var(--dark);
          text-align:center;
          padding:22px 16px 16px;
          border-top-left-radius:20px;border-top-right-radius:20px;
        }
        .auth-card__logo{width:52px;display:block;margin:0 auto 8px;}
        .auth-card__title{color:#fff;margin:0 0 6px;font-weight:700;font-size:20px;}
        .auth-card__subtitle{font-size:14px;color:#cbd5e1;margin:0;}

        /* Form */
        .auth-form{padding:20px;}

        .auth-label{display:block;font-weight:700;margin-bottom:6px;font-size:14px;color:#111827;}
        .input-wrap{
          display:flex;align-items:center;gap:8px;
          border:1px solid #e5e7eb;border-radius:10px;background:#fff;
          padding:10px 12px;margin-bottom:12px;
          transition:border .2s,box-shadow .2s;
        }
        .input-wrap:focus-within{border-color:var(--brand);box-shadow:0 0 0 3px rgba(14,165,177,.25);}
        .input-icon{color:#64748b;display:grid;place-items:center;}
        .form-control{flex:1;border:none;outline:none;font-size:14px;background:transparent;}
        .toggle-eye{cursor:pointer;color:#6b7280;}

        /* Button */
        .auth-btn.primary{
          width:100%;margin-top:4px;
          background:#111827;color:#fff;
          border:none;border-radius:10px;padding:12px;
          font-weight:800;font-size:15px;cursor:pointer;
          display:flex;align-items:center;justify-content:center;gap:8px;
          box-shadow:0 8px 20px rgba(0,0,0,.35);
          transition:background .2s,transform .05s;
        }
        .auth-btn.primary:hover{background:#000;}
        .auth-btn.primary:active{transform:translateY(1px);}

        /* Alerts */
        .alert{padding:10px 12px;border-radius:8px;margin-bottom:12px;font-size:14px;display:flex;align-items:center;gap:8px;}
        .alert-danger{background:#fee2e2;color:#991b1b;}
        .alert-success{background:#dcfce7;color:#166534;}

        /* Strength meter */
        .progress{background:#e5e7eb;border-radius:6px;overflow:hidden;margin-top:6px;height:6px;}
        .progress-bar{height:6px;transition:width .3s;}

        .muted{color:#6b7280;font-size:13px;text-align:center;margin-top:14px;}
        .link{color:#0ea5b1;font-weight:700;text-decoration:none;}
        .link:hover{text-decoration:underline;}

        @media(max-width:480px){.auth-card{max-width:360px;}}
      `}</style>

      <div className="auth-card">
        <div className="auth-card__header">
          <img src="assets/images/logo-sdm.png" alt="logo" className="auth-card__logo" />
          <h4 className="auth-card__title">Set New Password</h4>
          <p className="auth-card__subtitle">Choose a strong password for your account.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-danger">
              <FaExclamationCircle /> {error}
            </div>
          )}
          {success && (
            <div className="alert alert-success">
              <FaCheckCircle /> {success}
            </div>
          )}

          {/* New Password */}
          <label className="auth-label" htmlFor="newPassword">New Password</label>
          <div className="input-wrap">
            <span className="input-icon"><FaLock /></span>
            <input
              id="newPassword"
              type={showPassword ? "text" : "password"}
              className="form-control"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span
              className="toggle-eye"
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}>
            <span className={score===1?"text-danger":score===2?"text-warning":score===3?"text-success":"text-muted"}>
              {score===0?"":score===1?"Weak":score===2?"Medium":"Strong"}
            </span>
            <span className="text-muted">Min 8 characters</span>
          </div>
          <div className="progress">
            <div
              className="progress-bar"
              style={{
                width:`${(score/3)*100}%`,
                background:score===1?"#dc2626":score===2?"#f59e0b":score===3?"#16a34a":"transparent",
              }}
            />
          </div>

          {/* Confirm Password */}
          <label className="auth-label" htmlFor="confirmPassword">Confirm Password</label>
          <div className="input-wrap">
            <span className="input-icon"><FaLock /></span>
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              className="form-control"
              placeholder="Repeat new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <span
              className="toggle-eye"
              onClick={() => setShowConfirm(!showConfirm)}
              title={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <button className="auth-btn primary" type="submit" disabled={submitting}>
            {submitting ? "Updating..." : "Update Password"}
          </button>

          <p className="muted">
            Remembered your password? <Link to="/login" className="link">Sign in here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}