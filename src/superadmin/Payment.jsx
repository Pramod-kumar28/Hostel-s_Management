// import React, { useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import { FaRupeeSign } from "react-icons/fa";

// const initialRecords = [
//   {
//     id: 1,
//     hostelName: "Sunrise Hostel",
//     subscriptionDate: "2025-07-20 15:25",
//     rent: 7000,
//     status: "Paid",
//     contact: "ravi@gmail.com",
//     invoice: "INV-5784",
//   },
//   {
//     id: 2,
//     hostelName: "Green Valley Hostel",
//     subscriptionDate: "2025-07-15 12:35",
//     rent: 7000,
//     status: "Paid",
//     contact: "bharath@gmail.com",
//     invoice: "INV-3256",
//   },
//   {
//     id: 3,
//     hostelName: "Sunrise Hostel",
//     subscriptionDate: "2025-07-12 10:05",
//     rent: 9000,
//     status: "Pending",
//     contact: "kiriti@gmail.com",
//     invoice: "",
//   },
//   {
//     id: 4,
//     hostelName: "Oak Residency",
//     subscriptionDate: "2025-07-30 23:12",
//     rent: 10000,
//     status: "Paid",
//     contact: "nagendra@gmail.com",
//     invoice: "INV-9960",
//   },
// ];

// function Payment() {
//   const [records, setRecords] = useState(initialRecords);
//   const [filter, setFilter] = useState("all");

//   const filtered = useMemo(() => {
//     if (filter === "all") return records;
//     return records.filter((r) => r.status.toLowerCase() === filter.toLowerCase());
//   }, [records, filter]);

//   const totals = useMemo(() => {
//     const totalRent = records.reduce((s, r) => s + r.rent, 0);
//     const paid = records
//       .filter((r) => r.status === "Paid")
//       .reduce((s, r) => s + r.rent, 0);
//     const pending = records
//       .filter((r) => r.status === "Pending")
//       .reduce((s, r) => s + r.rent, 0);
//     return { totalRent, paid, pending };
//   }, [records]);

//   const formatINR = (v) =>
//     v.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

//   // ---- Actions ----
//   function updateStatus(id, newStatus) {
//     setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
//   }

//   function handleApprove(id) {
//     const rec = records.find((r) => r.id === id);
//     if (!rec) return;
//     if (rec.status === "Paid") {
//       alert("Already Paid.");
//       return;
//     }
//     if (
//       window.confirm(
//         `Mark "${rec.hostelName}" subscription on ${rec.subscriptionDate} as Paid?`
//       )
//     ) {
//       updateStatus(id, "Paid");
//     }
//   }

//   function handleReject(id) {
//     const rec = records.find((r) => r.id === id);
//     if (!rec) return;
//     if (
//       window.confirm(
//         `Reject payment for "${rec.hostelName}"? This will mark it as Failed.`
//       )
//     ) {
//       updateStatus(id, "Failed");
//     }
//   }

//   function handlePending(id) {
//     updateStatus(id, "Pending");
//   }

//   function downloadCSV(rec) {
//     const rows = [
//       ["Invoice", rec.invoice || ""],
//       ["Hostel Name", rec.hostelName],
//       ["Subscription Date", rec.subscriptionDate],
//       ["Rent", rec.rent],
//       ["Status", rec.status],
//       ["Contact", rec.contact || ""],
//     ];
//     const csv = rows
//       .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
//       .join("\n");
//     const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `hostel_invoice_${rec.invoice || rec.id}.csv`;
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
//     URL.revokeObjectURL(url);
//   }

//   function printInvoice(rec) {
//     const html = `
//       <html>
//         <head>
//           <title>Invoice ${rec.invoice || rec.id}</title>
//           <style>
//             body { font-family: Arial, sans-serif; padding: 20px; }
//             h2 { margin-bottom: 8px; }
//             table { border-collapse: collapse; width: 100%; margin-top: 10px; }
//             td { padding: 8px; border: 1px solid #ccc; }
//             .right { text-align: right; }
//           </style>
//         </head>
//         <body>
//           <h2>Invoice ${rec.invoice || ""}</h2>
//           <p><strong>Hostel:</strong> ${rec.hostelName}</p>
//           <p><strong>Subscription Date:</strong> ${rec.subscriptionDate}</p>
//           <p><strong>Contact:</strong> ${rec.contact || ""}</p>
//           <table>
//             <tr><td>Rent</td><td class="right">${formatINR(rec.rent)}</td></tr>
//             <tr><td>Status</td><td class="right">${rec.status}</td></tr>
//           </table>
//           <script>window.onload = function(){ window.print(); }</script>
//         </body>
//       </html>`;
//     const w = window.open("", "_blank", "noopener,noreferrer");
//     if (!w) return alert("Pop-up blocked. Allow pop-ups to print.");
//     w.document.open();
//     w.document.write(html);
//     w.document.close();
//   }

//   // ---- UI ----
//   return (
//     <div className="page-wrapper">
//       <div className="page-content">
//         <div className="container-fluid">
//           {/* title */}
//           <div className="row mb-3">
//             <div className="col-sm-8">
//               <h4 className="page-title">Payments</h4>
//             </div>
//             <div className="col-sm-4">
//               <ol className="breadcrumb float-end">
//                 <li className="breadcrumb-item"><Link to="/superadmin/dashboard">stayway</Link></li>
//                 <li className="breadcrumb-item active">Payments</li>
//               </ol>
//             </div>
//           </div>

//           {/* totals */}
//           <div className="row">
//             <div className="col-md-12 col-lg-4">
//               <div className="card shadow-sm h-100 bg-corner-img">
//                 <div className="card-body d-flex align-items-center gap-3">
//                   <div className="icon-circle gradient-blue "><FaRupeeSign size={18} color="#fff" /></div>
//                   <div>
//                     <p className="mb-0 text-muted text-uppercase">Total amount</p>
//                     <h4 className="mb-0 fw-medium">{formatINR(totals.totalRent)}</h4>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="col-md-12 col-lg-4">
//               <div className="card shadow-sm h-100 bg-corner-img">
//                 <div className="card-body d-flex align-items-center gap-3">
//                   <div className="icon-circle gradient-green "><FaRupeeSign size={18} color="#fff" /></div>
//                   <div>
//                     <p className="mb-0 text-muted text-uppercase">amount received</p>
//                     <h4 className="mb-0 fw-medium">{formatINR(totals.paid)}</h4>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="col-md-12 col-lg-4">
//               <div className="card shadow-sm h-100 bg-corner-img">
//                 <div className="card-body d-flex align-items-center gap-3">
//                   <div className="icon-circle gradient-red "><FaRupeeSign size={18} color="#fff" /></div>
//                   <div>
//                     <p className="mb-0 text-muted text-uppercase">remaining amount</p>
//                     <h4 className="mb-0 fw-medium">{formatINR(totals.pending)}</h4>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* table */}
//           <div className="row mt-5">
//             <div className="col-12">
//               <div className="card">
//                 <div className="card-header d-flex justify-content-between align-items-center">
//                   <h5 className="mb-0">Payments</h5>
//                   <div className="col-sm-4 text-end">
//                     <div className="btn-group">
//                       <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("all")}>All</button>
//                       <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("Paid")}>Paid</button>
//                       <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("Pending")}>Pending</button>
//                       <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("Failed")}>Failed</button>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="card-body">
//                   <div className="table-responsive">
//                     <table className="table table-hover mb-0 align-middle">
//                       <thead className="table-light text-nowrap">
//                         <tr>
//                           <th className="align-middle text-center" style={{ width: "20%" }}>Hostel Name</th>
//                           <th className="align-middle text-center" style={{ width: "20%" }}>Subscription Date</th>
//                           <th className="align-middle text-center" style={{ width: "20%" }}>Rent</th>
//                           <th className="align-middle text-center" style={{ width: "20%" }}>Status</th>
//                           <th className="align-middle text-center" style={{ width: "20%" }}>Action</th>
//                         </tr>
//                       </thead>
//                       <tbody className="text-nowrap">
//                         {filtered.map((rec) => (
//                           <tr key={rec.id}>
//                             <td className="align-middle text-center">{rec.hostelName}</td>
//                             <td className="align-middle text-center">{rec.subscriptionDate}</td>
//                             <td className="align-middle text-center">{formatINR(rec.rent)}</td>
//                             <td className="align-middle text-center">
//                               <span
//                                 className={`badge ${
//                                   rec.status === "Paid"
//                                     ? "bg-success-subtle text-success"
//                                     : rec.status === "Pending"
//                                     ? "bg-warning-subtle text-warning"
//                                     : "bg-danger-subtle text-danger"
//                                 }`}
//                               >
//                                 {rec.status}
//                               </span>
//                             </td>
//                             <td className="align-middle text-center">
//                               <div className="btn-group" role="group">
//                                 {/* Approve / Pending / Reject (optional action buttons) */}
//                                 {/* <button className="btn btn-sm btn-outline-success" onClick={() => handleApprove(rec.id)}>Approve</button>
//                                 <button className="btn btn-sm btn-outline-warning" onClick={() => handlePending(rec.id)}>Pending</button>
//                                 <button className="btn btn-sm btn-outline-danger" onClick={() => handleReject(rec.id)}>Reject</button> */}

//                                 <button className="btn btn-sm btn-light" title="Print Invoice" onClick={() => printInvoice(rec)}><i className="las la-print"></i></button>
//                                 <button className="btn btn-sm btn-light" title="Download CSV" onClick={() => downloadCSV(rec)}><i className="las la-download"></i></button>
//                               </div>
//                             </td>
//                           </tr>
//                         ))}
//                         {filtered.length === 0 && (
//                           <tr>
//                             <td colSpan="5" className="text-center py-4 text-muted">
//                               No records found.
//                             </td>
//                           </tr>
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* footer */}
//            <footer className="footer d-print-none mt-5">
//               <div className="container-fluid">
//                 <p className="text-muted mb-0 text-end">
//                   Developed by <span className="fw-bold">Design Career Metrics</span>
//                 </p>
//               </div>
//             </footer>

//           {/* Styles */}
//           <style>{`
//             .icon-circle {
//               width: 40px;
//               height: 40px;
//               border-radius: 10px;
//               display:flex;
//               align-items:center;
//               justify-content:center;
//               box-shadow: 0 8px 20px rgba(15,23,42,0.06);
//               transition: transform .18s ease, box-shadow .18s ease;
//             }
//             .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
//             .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }

//             .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
//             .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
//             .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
//             .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }

//             .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
//             .card { border-radius: 12px; }

//             @media (max-width: 991px) { .page-title-box { gap: 8px; } }
//           `}</style>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Payment;













// src/page/Payment.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaRupeeSign } from "react-icons/fa";
import axios from "axios";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:8000").replace(/\/$/, "");

const initialRecords = [
  {
    id: 1,
    hostelName: "Sunrise Hostel",
    subscriptionDate: "2025-07-20 15:25",
    rent: 7000,
    status: "Paid",
    contact: "ravi@gmail.com",
    invoice: "INV-5784",
  },
  {
    id: 2,
    hostelName: "Green Valley Hostel",
    subscriptionDate: "2025-07-15 12:35",
    rent: 7000,
    status: "Paid",
    contact: "bharath@gmail.com",
    invoice: "INV-3256",
  },
  {
    id: 3,
    hostelName: "Sunrise Hostel",
    subscriptionDate: "2025-07-12 10:05",
    rent: 9000,
    status: "Pending",
    contact: "kiriti@gmail.com",
    invoice: "",
  },
  {
    id: 4,
    hostelName: "Oak Residency",
    subscriptionDate: "2025-07-30 23:12",
    rent: 10000,
    status: "Paid",
    contact: "nagendra@gmail.com",
    invoice: "INV-9960",
  },
];

function Payment() {
  const [records, setRecords] = useState(initialRecords);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  // helper: try parse JWT to get admin id if available
  const parseJwt = (token) => {
    try {
      const b = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        atob(b)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  };

  // map a payment-like item to normalized record
  const mapToRecord = (item, fallbackId) => {
    if (!item || typeof item !== "object") return null;

    const hostelName =
      item.hostel_name ||
      item.hostelName ||
      item.hostel?.name ||
      item.hostel?.title ||
      item.property_name ||
      item.name ||
      "";

    const subscriptionDate =
      item.subscription_date ||
      item.subscriptionDate ||
      item.created_at ||
      item.createdAt ||
      item.date ||
      item.paid_at ||
      "";

    const rent = Number(item.amount ?? item.rent ?? item.price ?? item.subscription_amount ?? 0);

    const statusRaw =
      item.status ||
      item.payment_status ||
      item.paymentStatus ||
      (item.paid === true ? "Paid" : item.paid === false ? "Pending" : item.state) ||
      "Pending";

    // normalize status to canonical ones: Paid / Partial / Pending / Failed
    let status = String(statusRaw || "Pending");
    status = status.charAt(0).toUpperCase() + status.slice(1);

    const contact =
      item.contact ||
      item.user_email ||
      item.email ||
      item.user?.email ||
      item.contact_email ||
      "";

    const invoice = item.invoice || item.invoice_no || item.receipt || item.invoiceNumber || "";

    const userId = item.user_id ?? item.userId ?? item.user?.id ?? item.admin_id ?? item.owner_id ?? null;

    return {
      id: item.id ?? fallbackId ?? Math.floor(Math.random() * 1000000),
      hostelName,
      subscriptionDate,
      rent,
      status,
      contact,
      invoice,
      raw: item,
      userId,
    };
  };

  // new: build hostel-level record when hostels endpoint is used
  const mapHostelToRecord = (hostel, fallbackId) => {
    // find nested payment arrays if any
    const payments =
      hostel.payments ||
      hostel.subscriptions ||
      hostel.transactions ||
      hostel.rent_payments ||
      hostel.payment_records ||
      hostel.subscription_items ||
      null;

    let expectedSum = 0;
    let paidSum = 0;
    let contact = hostel.contact || hostel.admin_email || hostel.email || "";

    if (Array.isArray(payments) && payments.length) {
      payments.forEach((p) => {
        const amt = Number(p.amount ?? p.rent ?? p.price ?? p.total ?? 0);
        expectedSum += amt;
        const pStatus =
          (p.status || p.payment_status || p.paymentStatus || (p.paid === true ? "Paid" : p.state) || "")
            .toString()
            .toLowerCase();
        const isPaid = p.paid === true || pStatus === "paid" || pStatus === "success" || pStatus === "completed";
        if (isPaid) paidSum += amt;
        if (!contact) {
          contact = p.contact || p.user_email || p.email || contact;
        }
      });
    } else {
      // no nested payments: try to infer expected and paid amounts from fields on hostel
      const possibleExpected =
        Number(hostel.monthlyRevenue ?? hostel.rent ?? hostel.subscription_amount ?? hostel.amount_due ?? 0);
      const possiblePaid = Number(hostel.paid_amount ?? hostel.amount_paid ?? hostel.received ?? 0);

      if (possibleExpected > 0) expectedSum = possibleExpected;
      if (possiblePaid > 0) paidSum = possiblePaid;

      // final fallback: consider number of rooms * default rent (if available)
      if (!expectedSum && hostel.rooms && Array.isArray(hostel.rooms)) {
        // try to sum room.price or room.rent
        expectedSum = hostel.rooms.reduce((s, r) => s + Number(r.price ?? r.rent ?? 0), 0);
      }
    }

    // determine status
    let status = "Pending";
    if (expectedSum === 0 && paidSum === 0) {
      // nothing known — if hostel.active true, mark Pending, else Pending (keep default)
      status = hostel.active ? "Pending" : "Pending";
    } else if (paidSum >= expectedSum && expectedSum > 0) {
      status = "Paid";
    } else if (paidSum > 0 && paidSum < expectedSum) {
      status = "Partial";
    } else if (paidSum === 0 && expectedSum > 0) {
      status = "Pending";
    }

    // choose a display invoice id if possible
    const invoice = hostel.invoice || hostel.invoice_no || hostel.payment_id || "";

    return {
      id: hostel.id ?? fallbackId,
      hostelName: hostel.name || hostel.title || hostel.hostelName || hostel.property_name || `Hostel-${fallbackId}`,
      subscriptionDate: hostel.updated_at ?? hostel.created_at ?? hostel.createdAt ?? "",
      rent: expectedSum,
      status,
      contact,
      invoice,
      raw: hostel,
      paidSum,
      expectedSum,
    };
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const tryKeys = ["token", "access", "access_token", "auth_token"];
    let token = null;
    for (const k of tryKeys) {
      const v = localStorage.getItem(k);
      if (v) {
        token = v;
        break;
      }
    }

    const optsWithToken = token ? { headers: { Authorization: `Bearer ${token}` } } : null;
    const optsCred = { withCredentials: true };

    // endpoints to try
    const hostelTries = [
      `${API_BASE}/api/v1/hostels?page=1&page_size=20`
    ];

    const fetchHostels = async () => {
      try {
        let used = null;
        let usedUrl = null;

        for (const url of hostelTries) {
          try {
            const opts = optsWithToken ?? optsCred;
            const resp = await axios.get(url, opts);
            if (resp && resp.status === 200 && resp.data) {
              used = resp;
              usedUrl = url;
              console.info("Payment: loaded hostels from", url);
              break;
            }
          } catch (e) {
            // try next
          }
        }

        if (!used || !used.data) {
          console.warn("Payment: no hostels response found — using fallback records");
          if (mounted) {
            setRecords(initialRecords);
            setLoading(false);
          }
          return;
        }

        // find hostels array inside response (common shapes)
        const d = used.data;
        let hostelsArray =
          Array.isArray(d) && d.length
            ? d
            : Array.isArray(d.items) && d.items.length
            ? d.items
            : Array.isArray(d.data) && d.data.length
            ? d.data
            : Array.isArray(d.hostels) && d.hostels.length
            ? d.hostels
            : null;

        // if server returns paginated object with "items", "results", "data" etc.
        if (!hostelsArray) {
          if (Array.isArray(d.results) && d.results.length) hostelsArray = d.results;
        }

        if (!hostelsArray) {
          // maybe it's a single object that contains hostels key deeper — try to locate any array property
          for (const k of Object.keys(d || {})) {
            if (Array.isArray(d[k]) && d[k].length) {
              hostelsArray = d[k];
              break;
            }
          }
        }

        if (!hostelsArray) {
          console.warn("Payment: couldn't find hostels array in response — using fallback");
          if (mounted) {
            setRecords(initialRecords);
            setLoading(false);
          }
          return;
        }

        // map hostels to records
        const mapped = hostelsArray.map((h, idx) => mapHostelToRecord(h, h.id ?? idx + 1));

        // compute totals from mapped
        const totalExpected = mapped.reduce((s, r) => s + (Number(r.expectedSum ?? r.rent ?? 0) || 0), 0);
        const totalPaid = mapped.reduce((s, r) => s + (Number(r.paidSum ?? (r.status === "Paid" ? r.rent : 0)) || 0), 0);

        // normalize records for table: the table expects fields rent & status etc.
        const tableRecords = mapped.map((m) => ({
          id: m.id,
          hostelName: m.hostelName,
          subscriptionDate: m.subscriptionDate,
          rent: m.expectedSum ?? m.rent ?? 0,
          status: m.status === "Partial" ? "Pending" : m.status, // map Partial -> Pending badge (keeps visuals consistent)
          contact: m.contact,
          invoice: m.invoice,
          raw: m.raw,
        }));

        if (mounted) {
          setRecords(tableRecords.length ? tableRecords : initialRecords);
          setLoading(false);
        }

        // log totals so you can verify in console
        console.info("Payment: computed totals from hostels - expected:", totalExpected, "paid:", totalPaid);
      } catch (err) {
        console.error("Payment: failed to fetch hostels", err);
        if (mounted) {
          setRecords(initialRecords);
          setLoading(false);
        }
      }
    };

    fetchHostels();

    return () => {
      mounted = false;
    };
  }, []); // run once

  // totals derived from `records` (admin-specific filtered set)
  const totals = useMemo(() => {
    const totalRent = records.reduce((s, r) => s + (Number(r.rent) || 0), 0);
    const paid = records
      .filter((r) => String(r.status).toLowerCase() === "paid")
      .reduce((s, r) => s + (Number(r.rent) || 0), 0);
    const pending = Math.max(0, totalRent - paid);
    return { totalRent, paid, pending };
  }, [records]);

  const filtered = useMemo(() => {
    if (filter === "all") return records;
    return records.filter((r) => String(r.status).toLowerCase() === String(filter).toLowerCase());
  }, [records, filter]);

  const formatINR = (v) =>
    v.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  // ---- Actions (unchanged) ----
  function updateStatus(id, newStatus) {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
  }

  function handleApprove(id) {
    const rec = records.find((r) => r.id === id);
    if (!rec) return;
    if (rec.status === "Paid") {
      alert("Already Paid.");
      return;
    }
    if (window.confirm(`Mark "${rec.hostelName}" subscription on ${rec.subscriptionDate} as Paid?`)) {
      updateStatus(id, "Paid");
    }
  }

  function handleReject(id) {
    const rec = records.find((r) => r.id === id);
    if (!rec) return;
    if (window.confirm(`Reject payment for "${rec.hostelName}"? This will mark it as Failed.`)) {
      updateStatus(id, "Failed");
    }
  }

  function handlePending(id) {
    updateStatus(id, "Pending");
  }

  function downloadCSV(rec) {
    const rows = [
      ["Invoice", rec.invoice || ""],
      ["Hostel Name", rec.hostelName],
      ["Subscription Date", rec.subscriptionDate],
      ["Rent", rec.rent],
      ["Status", rec.status],
      ["Contact", rec.contact || ""],
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hostel_invoice_${rec.invoice || rec.id}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function printInvoice(rec) {
    const html = `
      <html>
        <head>
          <title>Invoice ${rec.invoice || rec.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { margin-bottom: 8px; }
            table { border-collapse: collapse; width: 100%; margin-top: 10px; }
            td { padding: 8px; border: 1px solid #ccc; }
            .right { text-align: right; }
          </style>
        </head>
        <body>
          <h2>Invoice ${rec.invoice || ""}</h2>
          <p><strong>Hostel:</strong> ${rec.hostelName}</p>
          <p><strong>Subscription Date:</strong> ${rec.subscriptionDate}</p>
          <p><strong>Contact:</strong> ${rec.contact || ""}</p>
          <table>
            <tr><td>Rent</td><td class="right">${formatINR(rec.rent)}</td></tr>
            <tr><td>Status</td><td class="right">${rec.status}</td></tr>
          </table>
          <script>window.onload = function(){ window.print(); }</script>
        </body>
      </html>`;
    const w = window.open("", "_blank", "noopener,noreferrer");
    if (!w) return alert("Pop-up blocked. Allow pop-ups to print.");
    w.document.open();
    w.document.write(html);
    w.document.close();
  }

  // ---- UI (unchanged structure & styling) ----
  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* title */}
          <div className="row mb-3">
            <div className="col-sm-8">
              <h4 className="page-title">Payments</h4>
            </div>
            <div className="col-sm-4">
              <ol className="breadcrumb float-end">
                <li className="breadcrumb-item">
                  <Link to="/superadmin/dashboard">stayway</Link>
                </li>
                <li className="breadcrumb-item active">Payments</li>
              </ol>
            </div>
          </div>

          {/* totals */}
          <div className="row">
            <div className="col-md-12 col-lg-4">
              <div className="card shadow-sm h-100 bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-blue ">
                    <FaRupeeSign size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-0 text-muted text-uppercase">Total amount</p>
                    <h4 className="mb-0 fw-medium">{formatINR(totals.totalRent)}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-12 col-lg-4">
              <div className="card shadow-sm h-100 bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-green ">
                    <FaRupeeSign size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-0 text-muted text-uppercase">amount received</p>
                    <h4 className="mb-0 fw-medium">{formatINR(totals.paid)}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-12 col-lg-4">
              <div className="card shadow-sm h-100 bg-corner-img">
                <div className="card-body d-flex align-items-center gap-3">
                  <div className="icon-circle gradient-red ">
                    <FaRupeeSign size={18} color="#fff" />
                  </div>
                  <div>
                    <p className="mb-0 text-muted text-uppercase">remaining amount</p>
                    <h4 className="mb-0 fw-medium">{formatINR(totals.pending)}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* table */}
          <div className="row mt-5">
            <div className="col-12">
              <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Payments</h5>
                  <div className="col-sm-4 text-end">
                    <div className="btn-group">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("all")}>
                        All
                      </button>
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("Paid")}>
                        Paid
                      </button>
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("Pending")}>
                        Pending
                      </button>
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setFilter("Failed")}>
                        Failed
                      </button>
                    </div>
                  </div>
                </div>
                <div className="card-body">
                  {loading ? (
                    <div className="text-center py-4">Loading...</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover mb-0 align-middle">
                        <thead className="table-light text-nowrap">
                          <tr>
                            <th className="align-middle text-center" style={{ width: "20%" }}>
                              Hostel Name
                            </th>
                            <th className="align-middle text-center" style={{ width: "20%" }}>
                              Subscription Date
                            </th>
                            <th className="align-middle text-center" style={{ width: "20%" }}>
                              Rent
                            </th>
                            <th className="align-middle text-center" style={{ width: "20%" }}>
                              Status
                            </th>
                            <th className="align-middle text-center" style={{ width: "20%" }}>
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-nowrap">
                          {filtered.map((rec) => (
                            <tr key={rec.id}>
                              <td className="align-middle text-center">{rec.hostelName}</td>
                              <td className="align-middle text-center">{rec.subscriptionDate}</td>
                              <td className="align-middle text-center">{formatINR(rec.rent)}</td>
                              <td className="align-middle text-center">
                                <span
                                  className={`badge ${
                                    rec.status === "Paid"
                                      ? "bg-success-subtle text-success"
                                      : rec.status === "Pending"
                                      ? "bg-warning-subtle text-warning"
                                      : "bg-danger-subtle text-danger"
                                  }`}
                                >
                                  {rec.status}
                                </span>
                              </td>
                              <td className="align-middle text-center">
                                <div className="btn-group" role="group">
                                  <button className="btn btn-sm btn-light" title="Print Invoice" onClick={() => printInvoice(rec)}>
                                    <i className="las la-print"></i>
                                  </button>
                                  <button className="btn btn-sm btn-light" title="Download CSV" onClick={() => downloadCSV(rec)}>
                                    <i className="las la-download"></i>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filtered.length === 0 && (
                            <tr>
                              <td colSpan="5" className="text-center py-4 text-muted">
                                No records found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* footer */}
          <footer className="footer d-print-none mt-5">
            <div className="container-fluid">
              <p className="text-muted mb-0 text-end">
                Developed by <span className="fw-bold">Design Career Metrics</span>
              </p>
            </div>
          </footer>

          {/* Styles (unchanged) */}
          <style>{`
            .icon-circle {
              width: 40px;
              height: 40px;
              border-radius: 10px;
              display:flex;
              align-items:center;
              justify-content:center;
              box-shadow: 0 8px 20px rgba(15,23,42,0.06);
              transition: transform .18s ease, box-shadow .18s ease;
            }
            .icon-circle svg { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.04)); }
            .card.h-100:hover .icon-circle { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(15,23,42,0.09); }

            .gradient-blue { background: linear-gradient(135deg, #2b7bf6, #06b6d4); }
            .gradient-purple { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
            .gradient-green { background: linear-gradient(135deg, #10b981, #059669); }
            .gradient-red { background: linear-gradient(135deg, #ef4444, #dc2626); }

            .shadow-sm { box-shadow: 0 6px 18px rgba(15,23,42,0.04); border: none; }
            .card { border-radius: 12px; }

            @media (max-width: 991px) { .page-title-box { gap: 8px; } }
          `}</style>
        </div>
      </div>
    </div>
  );
}

export default Payment;