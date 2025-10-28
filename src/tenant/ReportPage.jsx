// src/pages/SuperAdminReport.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Wallet, Building2, CheckCircle } from "lucide-react"; // ✅ new icons

function MonthlyIncomeCard({ monthlyIncome }) {
  const data = monthlyIncome && monthlyIncome.length ? monthlyIncome : [];

  const totalIncome = useMemo(
    () => data.reduce((s, m) => s + Number(m.amount), 0),
    [data]
  );

  const maxAmount = useMemo(
    () => (data.length ? Math.max(...data.map((m) => Number(m.amount))) : 1),
    [data]
  );

  // bar animation
  const [animProgress, setAnimProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const dur = 650;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setAnimProgress(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [data]);

  // SVG layout
  const viewBoxH = 220;
  const padTop = 28;
  const padBottom = 28;
  const usableH = viewBoxH - padTop - padBottom;
  const barGap = 10;
  const barMinW = 48;
  const count = data.length;
  const svgWidth = Math.max(360, count * (barMinW + barGap) + 24);

  const fmt = (v) => `₹${Number(v).toLocaleString()}`;

  return (
    <div className="card h-100">
      <div className="card-body d-flex flex-column">
        <h5 className="card-title mb-3">Monthly Income (₹)</h5>

        <style>{`
          .mi-svg-scroll { width:100%; overflow-x:auto; padding-bottom:8px; }
          .mi-svg { display:block; min-width: 320px; }
          .mi-bar-label { font-size:12px; fill:#0f1724; font-weight:600; }
          .mi-month-label { font-size:12px; fill:#6c757d; }
          .mi-bg-rect { fill:#f1f3f5; }
        `}</style>

        <div className="mi-svg-scroll">
          <svg
            className="mi-svg"
            width={svgWidth}
            height={viewBoxH}
            viewBox={`0 0 ${svgWidth} ${viewBoxH}`}
          >
            <line
              x1="0"
              x2={svgWidth}
              y1={viewBoxH - padBottom + 8}
              y2={viewBoxH - padBottom + 8}
              stroke="#e9ecef"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {data.map((d, i) => {
              const barW = barMinW;
              const x = i * (barW + barGap) + barGap / 2 + 8;
              const amount = Number(d.amount);
              const h = (amount / maxAmount) * usableH;
              const ah = h * animProgress;
              const ay = padTop + (usableH - ah);
              const labelY = Math.max(ay - 12, 16);

              return (
                <g key={i} transform={`translate(${x},0)`}>
                  <rect
                    x={0}
                    y={padTop}
                    width={barW}
                    height={usableH}
                    className="mi-bg-rect"
                    rx={6}
                    ry={6}
                  />
                  <rect
                    x={0}
                    y={ay}
                    width={barW}
                    height={Math.max(ah, 2)}
                    fill="#2b7bf6"
                    rx={6}
                    ry={6}
                  />
                  <rect
                    x={0}
                    y={labelY - 18}
                    width={barW}
                    height={18}
                    rx={6}
                    ry={6}
                    fill="#fff"
                    stroke="rgba(0,0,0,0.04)"
                  />
                  <text
                    x={barW / 2}
                    y={labelY - 6}
                    textAnchor="middle"
                    className="mi-bar-label"
                  >
                    {fmt(amount)}
                  </text>
                  <text
                    x={barW / 2}
                    y={viewBoxH - padBottom + 20}
                    textAnchor="middle"
                    className="mi-month-label"
                  >
                    {d.month}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="d-flex justify-content-between mt-3">
          <small className="text-muted">Total: {fmt(totalIncome)}</small>
          <small className="text-muted">
            Updated: {new Date().toLocaleDateString()}
          </small>
        </div>
      </div>
    </div>
  );
}

export default function SuperAdminReports() {
  // Hostels dataset
  const hostelsData = [
    { id: 1, name: "Ocean View Hostel", capacity: 100, occupied: 85, active: true },
    { id: 2, name: "Maple Residency", capacity: 80, occupied: 65, active: true },
    { id: 3, name: "Sunrise Lodge", capacity: 90, occupied: 70, active: false },
    { id: 4, name: "Green Valley Hostel", capacity: 60, occupied: 52, active: true },
  ];

  const totalHostels = hostelsData.length;
  const activeHostels = hostelsData.filter((h) => h.active).length;

  // Monthly Income
  const monthlyIncome = [
    { month: "Jan", amount: 50000 },
    { month: "Feb", amount: 60000 },
    { month: "Mar", amount: 55000 },
    { month: "Apr", amount: 70000 },
    { month: "May", amount: 65000 },
    { month: "Jun", amount: 75000 },
    { month: "Jul", amount: 80000 },
    { month: "Aug", amount: 72000 },
    { month: "Sep", amount: 69000 },
    { month: "Oct", amount: 77000 },
    { month: "Nov", amount: 81000 },
    { month: "Dec", amount: 85000 },
  ];

  // Complaints from Hostel Admins about the app
  const adminComplaints = [
    { id: 1, text: "Login not working on mobile app" },
    { id: 2, text: "Payment gateway issue with UPI" },
    { id: 3, text: "Slow dashboard loading" },
    { id: 4, text: "Notifications not reaching students" },
  ];

  const [animateBars, setAnimateBars] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimateBars(true), 200);
    return () => clearTimeout(t);
  }, []);

  const totalIncome = monthlyIncome.reduce(
    (s, m) => s + Number(m.amount),
    0
  );

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* Page Title */}
          <div className="row mb-3">
            <div className="col-12 d-flex justify-content-between align-items-center">
              <h4 className="page-title">Reports</h4>
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <a href="#">Stayway</a>
                </li>
                <li className="breadcrumb-item active">Reports</li>
              </ol>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="row g-3">
          

<div className="col-md-4">
  <div className="card bg-corner-img">
    <div className="card-body d-flex align-items-center">
      <Wallet className="me-3 text-success" size={32} />
      <div>
        <h6 className="mb-1">Total Income</h6>
        <h5 className="mb-0">₹{totalIncome.toLocaleString()}</h5>
      </div>
    </div>
  </div>
</div>


            <div className="col-md-4">
              <div className="card bg-corner-img">
                <div className="card-body d-flex align-items-center">
                  <Building2 className="me-3 text-primary" size={32} />
                  <div>
                    <h6 className="mb-1">Total Hostels</h6>
                    <h5 className="mb-0">{totalHostels}</h5>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card bg-corner-img">
                <div className="card-body d-flex align-items-center">
                  <CheckCircle className="me-3 text-success" size={32} />
                  <div>
                    <h6 className="mb-1">Active Hostels</h6>
                    <h5 className="mb-0">{activeHostels}</h5>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="row mt-3">
            {/* Hostel Occupancy */}
            <div className="col-lg-6 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">Hostel Occupancy</h5>
                  <div className="mt-3">
                    {hostelsData.map((h) => {
                      const percent = Math.round((h.occupied / h.capacity) * 100);
                      return (
                        <div className="mb-3" key={h.id}>
                          <div className="d-flex justify-content-between mb-1">
                            <div className="fw-semibold">
                              {h.name} — {h.occupied}/{h.capacity}
                            </div>
                            <div className="text-muted">{percent}%</div>
                          </div>
                          <div className="progress" style={{ height: "12px" }}>
                            <div
                              className="progress-bar bg-primary"
                              style={{
                                width: animateBars ? `${percent}%` : "0%",
                                transition: "width 900ms ease-in-out",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Income */}
            <div className="col-lg-6 mb-3">
              <MonthlyIncomeCard monthlyIncome={monthlyIncome} />
            </div>
          </div>

          {/* Admin Complaints Section */}
          <div className="row">
            <div className="col-12 mb-3">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">Admin Complaints (App Issues)</h5>
                  <ul className="list-group list-group-flush">
                    {adminComplaints.map((c) => (
                      <li key={c.id} className="list-group-item">
                        • {c.text}
                      </li>
                    ))}
                  </ul>
                </div>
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
      </div>
    </div>
  );
}
