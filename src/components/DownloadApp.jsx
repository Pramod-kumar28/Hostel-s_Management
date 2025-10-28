// src/components/HostelDownload.jsx
import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function HostelDownload({
  appName = "DCM Hostel Management",
  androidUrl = "https://play.google.com/store/apps/details?id=com.yourcompany.hostelapp",
  iosUrl = "https://apps.apple.com/app/id1234567890",
  apkUrl,
  phoneMockup = "/assets/images/hostelapp/student.png",
  playBadge = "/assets/images/extra/playstore.png",   // ✅ your official Play Store badge
  appStoreBadge = "/assets/images/extra/apple.png", // ✅ your official App Store badge
  stats = { beds: 1200, hostels: 35, cities: 8 },
}) {
  const styles = `
  :root{
    --ink:#0f172a; --muted:#64748b; --soft:#f8fafc; --line:#e5e7eb;
    --brand:#2563eb; --brand2:#0ea5e9; --dark:#0b1223;
    font: poppins, system-ui, sans-serif;
  }
  .dlx{ font-family: Inter, system-ui, sans-serif; }
  .container{ max-width:1200px; margin:0 auto; padding:0 16px; }
  .hero{
    position:relative; overflow:hidden; color:#fff; text-align:center;
    background: linear-gradient(135deg, #0b1223 0%, #1b2b57 45%, #2563eb 100%);
    padding: clamp(56px, 8vw, 96px) 0 0;
    height: 50vh;
  }
  .hero h1{ margin:0; font-size: clamp(28px, 5vw, 44px);}
  .hero p{ opacity:.9; margin: 10px auto 0; max-width: 840px; }
  .mesh{ position:absolute; inset:auto 0 0 0; height:84px; }
  .mesh svg{ display:block; width:100%; height:84px; }
  .intro{ background:#fff; }
  .grid{ display:grid; grid-template-columns:1.1fr .9fr; gap:32px; align-items:center; padding: clamp(28px,6vw,56px) 0; }
  @media (max-width: 992px){ .grid{ grid-template-columns:1fr; } }
  .lead h2{ margin:0 0 8px; font-size: clamp(22px, 3.6vw, 30px); color:var(--ink); }
  .lead p{ color:var(--muted); margin: 6px 0; line-height:1.75; }
  .checks{ display:grid; gap:10px; margin-top:14px; }
  .check{ display:flex; gap:10px; align-items:flex-start; }
  .dot{ width:18px; height:18px; border-radius:6px; background:#eaf6ef; color:#16a34a; display:grid; place-items:center; font-size:12px; }
  
  /* ✅ BADGE buttons */
  .badges{ display:flex; flex-wrap:wrap; gap:14px; margin:18px 0; }
  .badge{
    display:flex; align-items:center; background:black;
    border-radius:10px; padding:8px 14px; color:white;
    font-family:Arial, sans-serif; text-decoration:none;
    transition:transform .2s ease-in-out;
  }
  .badge img{ height:30px; margin-right:10px; }
  .badge:hover{ transform:scale(1.05); }
  .badge .t1{ font-size:12px; color:#ddd; }
  .badge .t2{ font-size:13px; }

  .apk-btn{ padding:12px 18px; border:1px dashed var(--line); border-radius:10px; background:#fff; color:var(--ink); text-decoration:none; }
  .apk-btn:hover{ background:#f1f5f9; }
  
  .mock{text-align:center;}
  .mock img{ max-width:280px; width:100%}
  .stats{ display:grid; grid-template-columns: repeat(3,1fr); gap:14px; margin-top:20px; }
  @media (max-width:640px){ .stats{ grid-template-columns:1fr; } }
  .stat{ border:1px dashed var(--line); border-radius:14px; padding:14px; background:#fff; display:flex; gap:12px; align-items:center; }
  .num{ font-size:26px;  color:var(--ink); }
  .lbl{ color:var(--muted); font-size:14px; }
  .cta{ background: linear-gradient(135deg, #0f172a, #111827); color:#fff; text-align:center; padding: clamp(30px,6vw,56px) 0; }
  .cta h3{ margin:0 0 10px; font-size: clamp(20px, 3.4vw, 30px); }
  .cta p{ opacity:.85; margin:0 0 16px; }
  .badgess{
    display:flex; flex-wrap:wrap; gap:14px;
    justify-content: center;
  }
  `;

  return (
    <div className="dlx">
      <style>{styles}</style>
        <Navbar/>
      {/* HERO */}
      <section className="hero">
        <div className="container">
          <h1>Download {appName}</h1>
          <p>
            The official app for Hostel Management — manage day-wise stays,
            payments, notices, complaints, and live dashboards for Admin, Warden
            & Students.
          </p>
        </div>
        <div className="mesh" aria-hidden>
          <svg viewBox="0 0 1440 84" preserveAspectRatio="none">
            <path
              fill="#fff"
              d="M0,64 C320,0 1120,128 1440,32 L1440,84 L0,84 Z"
              opacity="0.98"
            ></path>
          </svg>
        </div>
      </section>

      {/* INTRO */}
      <section className="intro">
        <div className="container grid">
          <div className="lead">
            <h2>All-in-one Hostel Management App</h2>
            <div className="checks">
              <div className="check"><span className="dot">✓</span> Day-wise booking & instant receipts</div>
              <div className="check"><span className="dot">✓</span> Online rent collection (UPI / NetBanking)</div>
              <div className="check"><span className="dot">✓</span> Mess menu & daily updates</div>
              <div className="check"><span className="dot">✓</span> Notices, complaints & staff assignment</div>
              <div className="check"><span className="dot">✓</span> Real-time occupancy & dues dashboard</div>
            </div>

            {/* ✅ Replaced with real buttons */}
            <div className="badges">
              {/* Google Play */}
              <a href={androidUrl} target="_blank" rel="noreferrer" className="badge">
                <img src={playBadge} alt="Google Play" />
                <div>
                  <div className="t1">GET IT ON</div>
                  <div className="t2">Google Play</div>
                </div>
              </a>

              {/* App Store */}
              <a href={iosUrl} target="_blank" rel="noreferrer" className="badge">
                <img src={appStoreBadge} alt="App Store" />
                <div>
                  <div className="t1">DOWNLOAD ON THE</div>
                  <div className="t2">App Store</div>
                </div>
              </a>

              {/* Optional Direct APK */}
              {apkUrl && (
                <a href={apkUrl} className="apk-btn">Direct APK</a>
              )}
            </div>
          </div>

          <div className="mock">
            <img src={phoneMockup} alt="Hostel App mockup" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="container">
          <h3>Get {appName} Today</h3>
          <p>
            Install the app and simplify hostel operations for admins, wardens,
            and students.
          </p>
          <div className="badgess align-center">
            <a href={androidUrl} target="_blank" rel="noreferrer" className="badge">
              <img src={playBadge} alt="Get it on Google Play" />
              <div>
                <div className="t1">GET IT ON</div>
                <div className="t2">Google Play</div>
              </div>
            </a>
            <a href={iosUrl} target="_blank" rel="noreferrer" className="badge">
              <img src={appStoreBadge} alt="Download on the App Store" />
              <div>
                <div className="t1">DOWNLOAD ON THE</div>
                <div className="t2">App Store</div>
              </div>
            </a>
            {apkUrl && <a href={apkUrl} className="apk-btn">Direct APK</a>}
          </div>
        </div>
      </section>
      <Footer/>
    </div>
  );
}
