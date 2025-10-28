
// src/authentication/LoginWithOTP.jsx
import React, { useMemo, useState } from "react";
import { FaMobileAlt, FaPaperPlane, FaFacebookF, FaGoogle } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

const DEV_MODE = true;

export default function LoginWithOTP() {
  const [rawPhone, setRawPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  // digits only, cap at 10
  const normalized = useMemo(() => rawPhone.replace(/\D/g, "").slice(0, 10), [rawPhone]);

  // pretty format: 98765 43210
  const pretty = useMemo(() => {
    if (!normalized) return "";
    if (normalized.length <= 5) return normalized;
    return `${normalized.slice(0, 5)} ${normalized.slice(5)}`;
  }, [normalized]);

  const isValidIndianMobile = (v) => /^[6-9]\d{9}$/.test(v);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    if (!isValidIndianMobile(normalized)) {
      setError("Please enter a valid Indian mobile number.");
      return;
    }
    setSending(true);
    try {
      const otp = (Math.floor(100000 + Math.random() * 900000)).toString();
      const fullPhone = `+91${normalized}`;
      sessionStorage.setItem("demo_otp", otp);
      sessionStorage.setItem("demo_phone", fullPhone);
      if (DEV_MODE) alert(`(DEV) OTP sent to ${fullPhone}: ${otp}`);
      setSent(true);
      setTimeout(() => {
        navigate(`/verify-otp?phone=${encodeURIComponent(fullPhone)}`, { replace: true });
      }, 450);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="otp-hero">
      <style>{`
        /* ========= Light theme tokens (matching your screenshot) ========= */
        :root{
          --page-start:#eaf3ff;   /* top light blue */
          --page-end:#cfe3ff;     /* bottom light blue */
          --card-bg:#ffffff;      /* clean white card */
          --text:#0f172a;         /* slate-900 */
          --muted:#64748b;        /* slate-500/600 */
          --border:#e2e8f0;       /* slate-200 */
          --ring:#93c5fd;         /* sky-300 for focus ring */
          --primary:#2563eb;      /* blue-600 button */
          --primary-hover:#1d4ed8;/* blue-700 */
          --success:#16a34a;      /* green-600 (sent state) */
          --shadow:0 18px 40px rgba(15,23,42,.10);
        }

        /* ========= Page background ========= */
        html, body { height:100%; margin:0; }
        body { overflow-y:scroll; }

        .otp-hero{
          min-height:100vh; display:flex; align-items:center; justify-content:center;
          padding:32px 18px;
          background: radial-gradient(1200px 800px at 50% -10%, #f6faff 0%, transparent 60%) ,
                      linear-gradient(180deg, var(--page-start), var(--page-end));
        }

        /* ========= Card ========= */
        .card{
          width:100%; max-width:480px;
          background:var(--card-bg);
          color:var(--text);
          border:1px solid var(--border);
          border-radius:18px;
          box-shadow:var(--shadow);
          overflow:hidden;
        }
        .card-header{ padding:24px 24px 12px; text-align:center; }
        .brand{ display:inline-flex; align-items:center; gap:10px; font-weight:800; letter-spacing:.2px; }
        .brand svg{ width:28px; height:28px; color:var(--primary); }
        .subtitle{ margin-top:6px; color:var(--muted); font-size:14px; }

        .card-body{ padding:20px 24px; }
        .label{ display:block; font-weight:700; font-size:13px; color:#334155; margin-bottom:8px; }

        .phone-wrap{
          display:flex; align-items:center; gap:10px;
          background:#fafafa; border:1px solid var(--border);
          border-radius:12px; padding:10px 12px;
        }
        .cc-pill{
          display:inline-flex; align-items:center; gap:6px;
          background:#ffffff; border:1px solid var(--border);
          color:#0f172a; padding:8px 10px; border-radius:10px; font-weight:700; font-size:13px;
        }
        .cc-pill .flag{ width:16px; height:16px; border-radius:3px;
          background:linear-gradient(#ff9933 33.33%, #fff 33.33% 66.66%, #138808 0);
          outline:1px solid rgba(0,0,0,.15);
        }

        .input-wrap{ display:flex; align-items:center; gap:10px; flex:1; }
        .input-icon{ color:#94a3b8; display:grid; place-items:center; }
        .phone-input{
          flex:1; border:none; outline:none; background:transparent;
          font-size:16px; letter-spacing:.5px; color:#0f172a;
        }
        .phone-input:focus{
          outline:2px solid var(--ring);
          outline-offset:2px;
          border-radius:8px;
        }

        .btn{
          width:100%; margin-top:14px; border:none; border-radius:12px; padding:12px 14px;
          font-weight:800; font-size:15px; cursor:pointer;
          color:#ffffff; background:var(--primary);
          transition: transform .06s, filter .2s, background-color .2s, opacity .2s;
        }
        .btn:hover{ background:var(--primary-hover); }
        .btn:active{ transform:translateY(1px); }
        .btn[disabled]{ opacity:.6; cursor:not-allowed; }
        .btn.success{
          background:var(--success);
        }

        .error{
          margin-top:10px; background:#fee2e2; border:1px solid #fecaca;
          color:#b91c1c; padding:10px; border-radius:10px; font-size:13px;
        }

        /* ========= Social Providers (subtle, like screenshot) ========= */
        .providers{
          margin-top:8px; border-top:1px solid var(--border);
          padding:16px 20px; text-align:center; background:#fff;
        }
        .kicker{ color:var(--muted); font-size:12px; }

        .socials{ margin-top:10px; display:flex; justify-content:center; gap:12px; }
        .sbtn{
          width:42px; height:42px; border-radius:999px; border:1px solid var(--border);
          display:grid; place-items:center; background:#ffffff; color:#0f172a; cursor:pointer;
          box-shadow:0 8px 18px rgba(2,6,23,.04);
          transition: transform .08s, filter .18s, box-shadow .18s;
        }
        .sbtn:hover{ box-shadow:0 10px 22px rgba(2,6,23,.08); }
        .sbtn:active{ transform:translateY(1px); }

        /* brand icon tints */
        .fb{ color:#1877F2; }
        .tw{ color:#000000; }
        .gg{ color:#DB4437; }
      `}</style>

      <div className={`card ${sent ? "sent-anim" : ""}`} role="region" aria-label="Login with OTP">
        <div className="card-header">
          <div className="brand" aria-label="Stayway">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="M12 3l8 4.5v9L12 21 4 16.5v-9L12 3z" strokeWidth="1.6"/>
              <circle cx="12" cy="12" r="3.2" strokeWidth="1.6"/>
            </svg>
            <span>Stayway</span>
          </div>
          <div className="subtitle">Sign in with your mobile number</div>
        </div>

        <form className="card-body" onSubmit={handleSendOTP} noValidate>
          <label className="label" htmlFor="phone">Mobile Number</label>
          <div className="phone-wrap">
            <span className="cc-pill" aria-label="Country code India">
              <span className="flag" aria-hidden="true" />
              +91
            </span>
            <div className="input-wrap">
              <span className="input-icon"><FaMobileAlt /></span>
              <input
                id="phone"
                className="phone-input"
                placeholder="e.g. 98765 43210"
                value={pretty}
                onChange={(e)=> setRawPhone(e.target.value)}
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={12}
                required
              />
            </div>
          </div>

          {error && <div className="error" role="alert">{error}</div>}

          <button
            className={`btn ${sent ? "success" : ""}`}
            type="submit"
            disabled={sending || !isValidIndianMobile(normalized)}
          >
            {sending ? "Sending..." : (sent ? "OTP Sent ✓" : <>Send OTP <FaPaperPlane style={{ marginLeft: 8 }} /></>)}
          </button>
        </form>

        <div className="providers">
          <div className="kicker">Or continue with</div>
          <div className="socials">
            <button className="sbtn fb" aria-label="Continue with Facebook">
              <FaFacebookF />
            </button>
            <button className="sbtn tw" aria-label="Continue with X">
              <FaXTwitter />
            </button>
            <button className="sbtn gg" aria-label="Continue with Google">
              <FaGoogle />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}