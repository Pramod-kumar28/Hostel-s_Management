import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaSyncAlt, FaSignInAlt } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";

const DEV_MODE = true;
const RESEND_SECONDS = 30;

export default function VerifyOTP() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const phone = useMemo(
    () => params.get("phone") || sessionStorage.getItem("demo_phone") || "",
    [params]
  );

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const inputsRef = useRef([]);

  // Countdown
  useEffect(() => {
    const timer = setInterval(
      () => setTimeLeft((t) => (t > 0 ? t - 1 : 0)),
      1000
    );
    return () => clearInterval(timer);
  }, []);

  // DEV: seed OTP if missing
  useEffect(() => {
    if (!sessionStorage.getItem("demo_otp")) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      sessionStorage.setItem("demo_otp", code);
      if (DEV_MODE && phone) alert(`(DEV) OTP sent to ${phone}: ${code}`);
    }
  }, [phone]);

  const focusInput = (i) => inputsRef.current[i]?.focus();

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    setError("");
    setOtp((prev) => {
      const next = [...prev];
      next[i] = val;
      return next;
    });
    if (val && i < 5) focusInput(i + 1);
    if (val && i === 5) setTimeout(() => handleVerify(), 80);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) focusInput(i - 1);
    if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      focusInput(i - 1);
    }
    if (e.key === "ArrowRight" && i < 5) {
      e.preventDefault();
      focusInput(i + 1);
    }
  };

  const handlePaste = (e) => {
    const text = (e.clipboardData?.getData("text") || "").replace(/\D/g, "");
    if (text.length === 6) {
      e.preventDefault();
      const next = text.split("").slice(0, 6);
      setOtp(next);
      setError("");
      setTimeout(() => focusInput(5), 0);
      setTimeout(() => handleVerify(), 100);
    }
  };

  const handleResend = () => {
    if (timeLeft > 0) return;
    setTimeLeft(RESEND_SECONDS);
    const newOtp = String(Math.floor(100000 + Math.random() * 900000));
    sessionStorage.setItem("demo_otp", newOtp);
    if (DEV_MODE) alert(`(DEV) OTP resent to ${phone}: ${newOtp}`);
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    setError("");

    const entered = otp.join("");
    if (entered.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setVerifying(true);
    try {
      const expected = sessionStorage.getItem("demo_otp");
      if (expected && expected === entered) {
        sessionStorage.removeItem("demo_otp");
        navigate("/dashboard", { replace: true });
      } else {
        setError("Invalid OTP. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="otp-screen">
      <style>{`
        :root {
          --brand: #2563eb;
          --brand-dark: #1e40af;
          --bg-1: #e0f2fe;
          --bg-2: #dbeafe;
          --card-bg: #ffffff;
        }

        .otp-screen {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: linear-gradient(135deg, var(--bg-1), var(--bg-2));
        }

        .auth-card {
          width: 100%;
          max-width: 380px;
          background: var(--card-bg);
          border-radius: 16px;
          box-shadow: 0 14px 40px rgba(0, 0, 0, 0.15);
          overflow: hidden;
          animation: fadeIn .3s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .auth-header {
          text-align: center;
          padding: 22px 18px;
          border-bottom: 1px solid #f1f5f9;
        }

        .auth-header img {
          width: 52px;
          height: 52px;
          margin-bottom: 8px;
        }

        .auth-header h1 {
          font-size: 20px;
          font-weight: 700;
          margin: 0 0 4px;
          color: #111827;
        }

        .auth-header p {
          margin: 0;
          font-size: 14px;
          color: #374151;
        }

        .auth-form {
          padding: 20px;
        }

        .auth-label {
          display: block;
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 8px;
          color: #111827;
        }

        .otp-grid {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-bottom: 14px;
        }

        .otp-input {
          width: 48px;
          height: 54px;
          text-align: center;
          font-size: 20px;
          font-weight: 700;
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          transition: all 0.2s;
        }

        .otp-input:focus {
          border-color: var(--brand);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
          outline: none;
        }

        .btn {
          width: 100%;
          border: none;
          border-radius: 10px;
          padding: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-primary {
          background: var(--brand);
          color: #fff;
          margin-top: 10px;
        }

        .btn-primary:hover {
          background: var(--brand-dark);
        }

        .btn-ghost {
          background: #f3f4f6;
          color: #374151;
          border: 1px solid #e5e7eb;
          margin-top: 10px;
        }

        .btn-ghost:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .error {
          margin-top: 10px;
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
          padding: 10px;
          border-radius: 8px;
          font-size: 13px;
        }

        .auth-footer {
          margin-top: 12px;
          text-align: center;
        }

        .auth-footer a {
          color: var(--brand);
          text-decoration: none;
          font-weight: 600;
        }

        .auth-footer a:hover {
          text-decoration: underline;
        }
      `}</style>

      <div className="auth-card">
        <div className="auth-header">
          <img src="/logo192.png" alt="logo" />
          <h1>Verify OTP</h1>
          <p>
            We sent a code to <strong>{phone || "your number"}</strong>
          </p>
        </div>

        <form className="auth-form" onSubmit={handleVerify}>
          <label className="auth-label" htmlFor="otp-0">
            Enter 6-digit code
          </label>

          <div
            className="otp-grid"
            role="group"
            aria-label="One-time password"
            onPaste={handlePaste}
          >
            {otp.map((d, i) => (
              <input
                key={i}
                id={`otp-${i}`}
                className="otp-input"
                maxLength={1}
                inputMode="numeric"
                pattern="[0-9]*"
                value={d}
                ref={(el) => (inputsRef.current[i] = el)}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                autoFocus={i === 0}
                aria-label={`Digit ${i + 1}`}
              />
            ))}
          </div>

          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={verifying}>
            {verifying ? "Verifying..." : <>Log In <FaSignInAlt style={{ marginLeft: 8 }} /></>}
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleResend}
            disabled={timeLeft !== 0}
            title={timeLeft === 0 ? "Resend OTP" : `Wait ${timeLeft}s`}
          >
            <FaSyncAlt style={{ marginRight: 6 }} />
            {timeLeft === 0 ? "Resend OTP" : `Resend in ${timeLeft}s`}
          </button>

          <div className="auth-footer">
            <a href="/LoginWithOTP">Change number</a>
          </div>
        </form>
      </div>
    </div>
  );
}
