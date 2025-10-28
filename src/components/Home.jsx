
// // src/pages/Home.jsx
// import React, { useMemo, useState, useEffect, useRef } from "react";
// import { Link } from "react-router-dom";
// import "bootstrap/dist/css/bootstrap.min.css";
// import Navbar from "../components/Navbar";
// import Footer from "../components/Footer";
// import { FaBed, FaUsers, FaShieldAlt, FaUserCircle, FaUtensils, FaRupeeSign, FaCalendarAlt, FaHeadset, FaStar, FaRegStar } from "react-icons/fa";

// function Home() {
//   const todayISO = useMemo(() => {
//     const d = new Date();
//     d.setHours(0, 0, 0, 0);
//     return d.toISOString().slice(0, 10);
//   }, []);
//   const [checkIn] = useState(todayISO);
//   const [checkOut] = useState(() => {
//     const d = new Date();
//     d.setDate(d.getDate() + 1);
//     d.setHours(0, 0, 0, 0);
//     return d.toISOString().slice(0, 10);
//   });

//   const testimonials = [
//       {
//         title: "Day-wise Stay Booking",
//         desc: (
//           <>
//             Pay only for the days you actually stay.<br />
//             Perfect for interviews, exams, and short trips.<br />
//             Extend or cut short anytime — zero lock-in.<br />
//             Instant confirmation and digital receipts.
//           </>
//         ),
//         icon: <FaCalendarAlt />,
//       },
//       {
//         title: "24/7 Support",
//         desc: (
//           <>
//             Help for bookings, payments, and emergencies.<br />
//             Quick FAQs for common issues.<br />
//             Priority escalation for safety matters.<br />
//             Friendly human support when you need it.
//           </>
//         ),
//         icon: <FaHeadset />,
//       },
//       {
//         title: "Room & Bed Management",
//         desc: (
//           <>
//             Manage room and bed availability.<br />
//             Assign beds to tenants.<br />
//             Track occupancy.<br />
//             Instant confirmation and digital receipts.<br />
//           </>
//         ),
//         icon: <FaBed />,
//       },
//     ];

//   const productBlocks = [
//     {
//       title: "Admin Application",
//       desc:
//         "The Admin App gives full visibility into hostel operations — all from a single dashboard. Admins can monitor activities, configure hostel settings, manage staff, and streamline communication with every stakeholder in real-time. Designed to ensure smooth governance, improved efficiency, and quick decision-making.",
//       bullets: [
//         "Support Deans, Directors, Wardens & Caretakers",
//         "Real-time operational monitoring",
//         "Approvals, Alerts, Notifications",
//       ],
//       img: "assets/images/hostelapp/dashboard.png",
//       cta: { label: "Get A Live Demo", to: "/contact" },
//     },
//     {
//       title: "Tenant Application",
//       desc:
//         "The Tenant App empowers residents with complete self-service tools. From booking rooms to making online payments, raising complaints, and tracking services — everything is just a tap away. It reduces dependency on wardens, provides transparency, and ensures students always have support at their fingertips.",
//       bullets: [
//         "Easy booking & room allocation",
//         "Pay rent online (UPI / NetBanking)",
//         "Instant PDF receipts",
//         "Raise complaints & track status",
//       ],
//       img: "assets/images/hostelapp/student.png",
//       cta: { label: "Try Tenant App", to: "/contact" },
//     },
//     {
//       title: "Reports in Admin",
//       desc:
//         "Create clarity with built-in reports. Track occupancy, payments, complaints and more with visual dashboards and exportable summaries.",
//       bullets: [
//         "Occupancy & movement insights",
//         "Approve workflow requests",
//         "Broadcast announcements",
//         "Security & audit logs",
//       ],
//       img: "assets/images/hostelapp/report1.png",
//       cta: { label: "See How It Works", to: "/contact" },
//     },
//   ];

//   const phoneFeatures = [
//     { title: "Total Beds & Vacancy", desc: "Monitor filled beds and live vacancy to plan allotments quickly.", icon: <FaBed /> },
//     { title: "Tenant Profile", desc: "All resident details, contacts, and quick actions in one place.", icon: <FaUserCircle /> },
//     { title: "Mess Menu & Notices", desc: "Daily menu and announcements delivered in-app, always up to date.", icon: <FaUtensils /> },
//     { title: "Payments & History", desc: "Pay rent online, download receipts, and view full ledger history.", icon: <FaRupeeSign /> },
//   ];

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [showStickyCTA, setShowStickyCTA] = useState(true);
//   const [reveal, setReveal] = useState(false);
//   const phoneSectionRef = useRef(null);
//   const scrollRef = useRef(null);

//   useEffect(() => {
//     const scrollContainer = scrollRef.current;
//     if (!scrollContainer) return;
//     const cardWidth = 320 + 16;

//     const scrollToIndex = (index) => {
//       scrollContainer.scrollTo({ left: index * cardWidth, behavior: "smooth" });
//     };

//     scrollToIndex(currentIndex);
//     const interval = setInterval(() => {
//       setCurrentIndex((prevIndex) => {
//         const nextIndex = (prevIndex + 1) % reviews.length;
//         scrollToIndex(nextIndex);
//         return nextIndex;
//       });
//     }, 3500);
//     return () => clearInterval(interval);
//   }, [currentIndex]);

//   const reviews = [
//   {
//     name: "Sai Kumar Reddy",
//     role: "Student",
//     review:
//       "This app simplified my hostel stay. Easy bookings and instant payment receipts save a lot of time.",
//     rating: 5,
//     date: "2025-01-12",
//     avatar: "https://i.pravatar.cc/100?img=11",
//   },
//   {
//     name: "Lakshmi Prasanna",
//     role: "Warden",
//     review:
//       "Tenant management is much easier now. I can allot rooms and track occupancy in just a few clicks.",
//     rating: 4,
//     date: "2025-02-03",
//     avatar: "https://i.pravatar.cc/100?img=32",
//   },
//   {
//     name: "Raghavendra Babu",
//     role: "Admin",
//     review:
//       "The dashboards are very detailed. Reports and reconciliation are accurate and help in audits.",
//     rating: 5,
//     date: "2025-03-22",
//     avatar: "https://i.pravatar.cc/100?img=45",
//   },
//   {
//     name: "Keerthana Devi",
//     role: "Student",
//     review:
//       "I love the real-time mess menu updates and reminders. Hostel life is more organized now.",
//     rating: 4,
//     date: "2025-04-08",
//     avatar: "https://i.pravatar.cc/100?img=56",
//   },
//   {
//     name: "Venkatesh Reddy",
//     role: "Warden",
//     review:
//       "Complaint tracking is transparent, and I can resolve issues quickly. Tenants are happier.",
//     rating: 5,
//     date: "2025-04-27",
//     avatar: "https://i.pravatar.cc/100?img=65",
//   },
//   {
//     name: "Anusha Konidela",
//     role: "Admin",
//     review:
//       "With digital KYC and police verification built-in, the compliance process is smoother.",
//     rating: 4,
//     date: "2025-05-14",
//     avatar: "https://i.pravatar.cc/100?img=70",
//   },
// ];

//  function ReviewCarousel() {
//   const [index, setIndex] = useState(0);

//   // Auto-change review every 5 seconds
//   useEffect(() => {
//     const timer = setInterval(() => {
//       setIndex((prev) => (prev + 1) % reviews.length);
//     }, 5000);
//     return () => clearInterval(timer);
//   }, []);

//   const review = reviews[index];

//   return (
//     <section style={{ padding: "50px 20px", background: "#f9fafb" }}>
//       <div
//         style={{
//           maxWidth: "720px",
//           margin: "0 auto",
//           background: "#fff",
//           borderRadius: "16px",
//           padding: "28px",
//           boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
//           textAlign: "center",
//         }}
//       >
//         <img
//           src={review.avatar}
//           alt={review.name}
//           style={{
//             width: 80,
//             height: 80,
//             borderRadius: "50%",
//             marginBottom: "16px",
//           }}
//         />
//         <h4 style={{ marginBottom: "4px", fontWeight: "700", color: "#0f172a" }}>
//           {review.name}
//         </h4>
//         <p style={{ margin: 0, color: "#6b7280", fontSize: "15px" }}>
//           {review.role} • {review.date}
//         </p>

//         {/* Star Rating */}
//         <div style={{ margin: "10px 0" }}>
//           {Array.from({ length: 5 }).map((_, i) =>
//             i < review.rating ? (
//               <FaStar key={i} color="#fbbf24" size={20} />
//             ) : (
//               <FaRegStar key={i} color="#fbbf24" size={20} />
//             )
//           )}
//         </div>

//         <p style={{ fontSize: "16px", color: "#374151", marginTop: "10px" }}>
//           “{review.review}”
//         </p>
//       </div>

//       {/* Dots for navigation */}
//       <div style={{ textAlign: "center", marginTop: "16px" }}>
//         {reviews.map((_, i) => (
//           <span
//             key={i}
//             onClick={() => setIndex(i)}
//             style={{
//               height: 10,
//               width: 10,
//               margin: "0 5px",
//               background: i === index ? "#2563eb" : "#d1d5db",
//               borderRadius: "50%",
//               display: "inline-block",
//               cursor: "pointer",
//             }}
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

//   useEffect(() => {
//     const node = phoneSectionRef.current;
//     if (!node) return;
//     const io = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setReveal(true);
//           io.unobserve(entry.target);
//         }
//       },
//       { root: null, rootMargin: "0px 0px -20% 0px", threshold: 0.5 }
//     );
//     io.observe(node);
//     return () => io.disconnect();
//   }, []);

//   useEffect(() => {
//     const kick = () => {
//       if (!phoneSectionRef.current) return;
//       const rect = phoneSectionRef.current.getBoundingClientRect();
//       if (rect.top < window.innerHeight * 0.85) setReveal(true);
//     };
//     window.addEventListener("load", kick);
//     kick();
//     return () => window.removeEventListener("load", kick);
//   }, []);

//   useEffect(() => {
//     const t = setTimeout(() => setShowStickyCTA(true), 500);
//     return () => clearTimeout(t);
//   }, []);

//   const styles = `
//     body { background:#fdfdfd; }

//     /* ===== HERO WITH IMAGE (Left-aligned text + better mobile fit) ===== */
//     .hero {
//       position:relative;
//       background-image: url("assets/images/hostelapp/hostel7.jpg"); 
//       background-repeat: no-repeat;
//       background-size: cover;                 /* ensure full bleed */
//       background-position: center;            /* desktop focal point */
//       min-height: 30vh;
//       display:flex;
//       align-items:flex-center;                   /* text sits near bottom */
//       justify-content:flex-start;             /* push content to left */
//       color:#fff;
//       text-align: center;                       /* hard-left text */
//     }
//     .hero::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.48), rgba(0,0,0,.30)); }
//     .hero-overlay {
//       position:relative; z-index:1;
//       width:100%; max-width:1100px;
//       display:flex; flex-direction:column; gap:10px;
//       align-items:flex-start;                 /* left-align children */
//       margin-left: clamp(4px, 4vw, 40px);     /* breathing room from edge */
//     }
//     .hero h1 { font-size: clamp(26px, 4vw, 44px); margin-bottom:.25rem; line-height:1.15; }
//     .hero-sub { opacity:.98; max-width:760px; font-size: clamp(14px, 2.4vw, 18px); }

//     /* Tighter composition + correct background fit on small screens */
//     @media (max-width: 768px){
//       .hero {
//         min-height: 48vh;                     /* a bit shorter on phones */
//         padding: 24px 0px;
//         background-position: center top;      /* keep subject visible */
//       }
//       .hero-overlay {
//         margin-left: 2px;
//       }
//       .hero h1 { font-size: clamp(24px, 5.5vw, 34px); }
//       .hero-sub { font-size: clamp(13.5px, 3.6vw, 16px); max-width: 92%; }
//     }
//       .hero-overlay {
//   position: relative;
//   z-index: 1;
//   width: 100%;
//   max-width: 1100px;
//   display: flex;
//   flex-direction: column;
//   gap: 14px;             /* consistent spacing */
//   align-items: flex-start; /* keeps everything left aligned */
//   margin-left: clamp(16px, 6vw, 60px); /* even padding */
// }

// .hero-overlay h1,
// .hero-overlay .hero-sub,
// .hero-overlay .demo-btn-wrap {
//   text-align: left; /* ensure text and button align to same edge */
//   width: auto;      /* no full width stretching */
// }

//     /* ===== CONTENT ===== */
//     .section { padding: 52px 20px; background:#fff; }
//     .section.alt { background:#f8fafc; }
//     .container-narrow { max-width:1100px; margin:0 auto; }
//     .section h2 { font-size: clamp(22px, 3.4vw, 30px); color:#0f172a; margin-bottom: 16px; }
//     .section p { color:#374151; font-size: 16px; line-height: 1.6; }
//     .grid-2 { display:grid; grid-template-columns: 1.1fr 0.9fr; gap: 28px; align-items:center; }
//     @media (max-width: 992px){ .grid-2 { grid-template-columns:1fr; } }
//     .section img.side-img{
//       width:100%; max-width:520px; border-radius: 16px;
//       box-shadow: 0 10px 30px rgba(2,6,23,.12); border: 1px solid #e5e7eb; object-fit: cover;
//     }
//     .bullets { margin: 12px 0 0; padding-left: 18px; }
//     .bullets li { margin-bottom: 6px; color:#374151; }


//     /* ===== DAY-WISE FEATURE ===== */
//     .daywise { padding: 42px 20px; background:#fff; }
//     .daywise-wrap { max-width:1200px; margin:0 auto; display:grid; grid-template-columns: 1.05fr .95fr; gap:28px; align-items:center; }
//     @media (max-width: 992px){ .daywise-wrap { grid-template-columns: 1fr; } }
//     .daywise-img-wrap { position:relative; display:flex; align-items:center; justify-content:center; padding:10px; }
//     .daywise-img { width:100%; max-width:620px; border-radius:22px; border:1px solid #e5e7eb; box-shadow: 0 14px 40px rgba(2,6,23,.12); animation: floatY 4.5s ease-in-out infinite; object-fit: cover; }
//     @media (max-width: 992px){ .daywise-img { max-width:100%; object-fit:cover } }
//     @keyframes floatY { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
//     .daywise-content h2 { margin-bottom:8px; color:#111827; font-size: clamp(20px, 3vw, 28px); }
//     .daywise-high { display:flex; gap:10px; flex-wrap:wrap; margin:10px 0 16px; }
//     .chip { background:#f1f5f9; border:1px solid #e2e8f0; color:#0f172a; border-radius:999px; padding:8px 12px; font-size:.9rem; }
//     .daywise-points { margin:0; padding:0; list-style:none; color:#374151; font-size: clamp(14px, 2.4vw, 16px); }
//     .daywise-points li { display:flex; gap:8px; align-items:flex-start; margin:10px 0; }
//     .checkdot { width:20px; height:20px; border-radius:50%; background:#22c55e; flex:0 0 20px; margin-top:2px; box-shadow:0 0 0 3px #dcfce7 inset; }
//     .daywise-cta { display:flex; gap:10px; flex-wrap:wrap; margin-top:16px; }
//     .btn-solid { background:#111827; color:#fff; border:0; border-radius:12px; padding:12px 18px; cursor:pointer; transition: transform .15s ease, filter .15s ease; margin: 0 10px 0 0; }
//     .btn-solid:hover { transform: translateY(-2px); filter: brightness(1.05); }
//     .btn-ghost { background:#fff; color:#111827; border:1px solid #e5e7eb; border-radius:12px; padding:12px 18px; cursor:pointer; transition: transform .15s ease, background .15s ease; }
//     .btn-ghost:hover { transform: translateY(-2px); background:#f8fafc; }

//       /* ===== FEATURE CARDS ===== */
//       .section-heading { margin: 8px 0 0; text-align:center; color:#374151; font-size: clamp(22px, 3.4vw, 30px); }
//       .cards-grid { max-width:1200px; margin: 0 auto; display:grid; gap:22px; padding:28px 20px 40px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
//       .feature-card {
//         --radius: 20px; --bg1: #ffffff; --bg2: #f8fafc; --ring1: #93c5fd; --ring2: #a78bfa; --ring3: #f472b6;
//         position: relative; border-radius: var(--radius); padding: 24px 20px; text-align: center; overflow: hidden;
//         background: linear-gradient(var(--bg1), var(--bg1)) padding-box, conic-gradient(from 180deg at 50% 50%, var(--ring1), var(--ring2), var(--ring3), var(--ring1)) border-box;
//         border: 1px solid transparent; box-shadow: 0 6px 18px rgba(2,6,23,.08);
//         transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, background .35s ease;
//         min-height: 340px; display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch;
//       }
//       .feature-card::before { content: ""; position: absolute; inset: 0; z-index: 0;
//         background: radial-gradient(120% 120% at 0% 0%, var(--bg2) 0%, transparent 60%), radial-gradient(130% 130% at 100% 0%, rgba(167,139,250,.15) 0%, transparent 55%), radial-gradient(140% 140% at 0% 100%, rgba(147,197,253,.15) 0%, transparent 55%); }
//       .feature-card:hover { transform: translateY(-8px); box-shadow: 0 18px 44px rgba(2,6,23,.16); }
//       .feature-card__icon { position: relative; z-index: 2; width: 70px; height: 70px; margin: 0 auto 12px; border-radius: 999px;
//         background: linear-gradient(#fff, #fff) padding-box, conic-gradient(var(--ring1), var(--ring2), var(--ring3), var(--ring1)) border-box; border: 2px solid transparent; display: grid; place-items: center; box-shadow: 0 6px 16px rgba(157, 161, 175, 1);}
//       .feature-card__icon .fi-icon { font-size: 24px; object-fit:contain; filter: drop-shadow(0 2px 6px rgba(0,0,0,.12)); }
//       .feature-card__title { position:relative; z-index:2; margin-bottom:8px; color:#0f172a; font-weight:700; font-size: clamp(16px, 2.8vw, 20px); }
//       .feature-card__desc { position:relative; z-index:2; color:#374151; font-size:.96rem; line-height:1.5; }
//       .feature-card__spacer { flex:1 1 auto; }
//       .feature-card__cta { position: relative; z-index: 2; align-self: center; margin-top: 14px; padding: 10px 18px; border-radius: 999px; background: #195cec; color: #fff; font-weight: 600; text-decoration: none; box-shadow: 0 6px 16px rgba(2,6,23,.15); opacity: 0; transform: translateY(8px); pointer-events: none; transition: opacity .25s ease, transform .25s ease, box-shadow .25s ease; }
//       .feature-card:hover .feature-card__cta { opacity: 1; transform: translateY(0); pointer-events: auto; }
//       .feature-card__cta:hover { box-shadow: 0 10px 22px rgba(2,6,23,.22); }

//     /* ===== HOSTEL INFO ===== */
//     .hostel-section { padding:56px 20px; background:#f8fafc; }
//     .hostel-container { max-width:1200px; margin:0 auto; display:grid; grid-template-columns:1fr 1fr; gap:30px; align-items:center; }
//     @media(max-width:900px){ .hostel-container{ grid-template-columns:1fr; } }
    
//     .benefits-phone { border-radius:24px; box-shadow:0 8px 25px rgba(0,0,0,.12); border:1px solid #e5e7eb; max-height:400px; object-fit:cover; width:100%; }
    
//     .hostel-feature {
//   display: flex;
//   align-items: flex-start;   /* aligns icon top with text top */
//   gap: 14px;
//   margin-bottom: 18px;
// }

// .icon-circle {
//   flex-shrink: 0;
//   width: 48px; 
//   height: 44px;
//   border-radius: 12px;       /* rounded square instead of full circle */
//   background: #60a5fa;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   color: #fff;
//   font-size: 20px;
//   margin-top: 4px;           /* small tweak so it lines up visually */
// }


//     /* ===== PRODUCT SECTION ===== */
//     .product-section { padding: 56px 0 16px; background:#fff; }
//     .product-section h2 { color:#0f172a; }
//     @keyframes pFloat { 0%,100%{ transform:translateY(0)} 50%{ transform:translateY(-8px)} }
//     .product-bullets { color:#374151; font-size:1rem; line-height:1.6; }
//     .product-bullets li { margin-bottom: .5rem; }
//     .phone-mockup-wrap{ position: relative; display: inline-block; }
//     .phone-mockup{ position: relative; z-index: 1; max-width: 360px; width: 90%; margin: 0 auto; display: block; animation: pFloat 4s ease-in-out infinite; }

//     /* ===== PHONE FEATURE SHOWCASE ===== */
//     .phone-feature-showcase{ position: relative; padding: 64px 20px; background: #f9fafb; overflow: hidden; text-align: center; }
//     .phone-feature-heading { font-size: clamp(20px, 3.2vw, 28px); font-weight: 700; margin-bottom: 32px; color: #111827; }
//     .circle-bg { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); border-radius: 50%; background: rgba(59,130,246,0.08); z-index: 0; animation: pulse 6s linear infinite; }
//     .circle-bg:nth-child(1) { width: 260px; height: 260px; background: rgba(59,130,246,0.12); animation-delay: 0s; }
//     .circle-bg:nth-child(2) { width: 420px; height: 420px; background: rgba(236,72,153,0.1); animation-delay: 2s; }
//     .circle-bg:nth-child(3) { width: 600px; height: 600px; background: rgba(16,185,129,0.1); animation-delay: 4s; }
//     @keyframes pulse {
//       0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.8; }
//       50% { transform: translate(-50%, -50%) scale(1.05); opacity: 0.4; }
//       100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.8; }
//     }
//     .phone-mockup-main { max-width: 390px; width: 90%; margin: 0 auto; animation: pFloat 4s ease-in-out infinite; filter: drop-shadow(0 12px 26px rgba(2,6,23,.15)); position: relative; z-index: 2; }

//     .feature-bubble{
//       --blur: 10px;
//       --card: rgba(255,255,255,.82);
//       --ring1: #93c5fd; --ring2: #a78bfa; --ring3: #f472b6;
//       position: absolute; display:flex; align-items:flex-start; gap:12px;
//       max-width: 280px; padding: 16px 18px; border-radius: 16px;
//       background: linear-gradient(var(--card), var(--card)) padding-box,
//                   conic-gradient(from 180deg, var(--ring1), var(--ring2), var(--ring3), var(--ring1)) border-box;
//       border: 1px solid transparent; box-shadow: 0 14px 40px rgba(2,6,23,.12);
//       backdrop-filter: blur(var(--blur)); -webkit-backdrop-filter: blur(var(--blur));
//       opacity: 0; transform: translateX(var(--startX)) scale(.98);
//       transition: transform .8s cubic-bezier(.2,.8,.2,1), opacity .6s ease, box-shadow .25s ease;
//       z-index: 3;
//     }
//     .feature-bubble:hover{ box-shadow: 0 20px 50px rgba(2,6,23,.18); transform: translateX(calc(var(--startX) * .2)) scale(1); }
//     .bubble-icon{ width:38px; height:38px; border-radius:12px; display:grid; place-items:center; font-size:18px; background: #fff; box-shadow: 0 6px 14px rgba(2,6,23,.08); }
//     .feature-bubble h5{ margin:0 0 6px; font-weight:700; color:#0f172a; font-size:1rem; }
//     .feature-bubble p{ margin:0; color:#374151; font-size:.93rem; line-height:1.45; }
//     .feature-bubble.left.top    { top: 16%; left: 6%;  --startX: -220px; }
//     .feature-bubble.left.bottom { bottom: 14%; left: 6%; --startX: -220px; }
//     .feature-bubble.right.top   { top: 16%; right: 6%; --startX: 220px; }
//     .feature-bubble.right.bottom{ bottom: 14%; right: 6%;--startX: 220px; }
//     .phone-feature-showcase.reveal-on .feature-bubble{ opacity: 1; transform: translateX(0) scale(1); }
//     @media (max-width: 992px){
//       .feature-bubble{ position: relative; left: auto; right: auto; top: auto; bottom: auto; margin: 14px auto 0; --startX: 0; width: min(92%, 520px); }
//     }

//     /* ===== Sticky Download CTA ===== */
//     .sticky-cta {
//       position: fixed;
//       left: 85%;
//       bottom: calc(env(safe-area-inset-bottom, 0px) + 58px);
//       transform: translateX(-50%);
//       z-index: 9999;
//       display: flex; align-items: center; justify-content: center;
//       pointer-events: none;
//     }
//     /* Smaller sticky button + mobile tweaks */
//     .sticky-cta { bottom: 42px; }
//     .dl-btn{
//       pointer-events: auto;
//       display: inline-flex; align-items: center; gap: 10px;
//       padding: 10px 16px;
//       border-radius: 999px; font-weight: 800; text-decoration: none;
//       font-size: 1.2rem; letter-spacing: .3px; border: 0; cursor: pointer; color: #fff;
//       background: linear-gradient(135deg,#173777, #1441a4);
//       background-size: 300% 100%;
//       box-shadow: 0 10px 30px rgba(0,0,0,.18); position: relative; isolation: isolate;
//       gap: 8px;
//     }
//     @media (max-width: 576px){
//       .sticky-cta{ left: 50%; bottom: 18px; transform: translateX(-50%); }
//       .dl-btn{ padding: 6px 12px; font-size: 1.2rem; gap: 6px; box-shadow: 0 4px 12px rgba(0,0,0,.14); }
//       .dl-btn::before, .dl-btn::after{ display:none; }
//     }
//     .dl-btn::before { content: ""; position: absolute; inset: -6px; border-radius: inherit;
//       background: radial-gradient(60% 60% at 50% 50%, rgba(255,255,255,.35), transparent 70%); filter: blur(6px);
//       z-index: -1; animation: ring 1.8s ease-out infinite; pointer-events:none; }
//     .dl-btn::after { content: ""; position: absolute; top: 8px; left: 12px; width: 8px; height: 8px; border-radius: 50%;
//       background: rgba(255,255,255,.95); filter: blur(0.5px); animation: sparkle 1.6s ease-in-out infinite; pointer-events:none; }
//     @keyframes gradientShift { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }
//     @keyframes glowPulse { 0%, 100% { box-shadow: 0 10px 30px rgba(0,0,0,.18), 0 0 0 0 rgba(255,255,255,0.35); transform: translateY(0); }
//       50% { box-shadow: 0 12px 36px rgba(0,0,0,.22), 0 0 0 10px rgba(255,255,255,0.12); transform: translateY(-2px); } }
//     @keyframes ring { 0% { opacity: .65; transform: scale(.9); } 100% { opacity: 0; transform: scale(1.15); } }
//     @keyframes sparkle { 0%, 100% { transform: translate(0,0) scale(1); opacity: .9; } 50% { transform: translate(6px,-6px) scale(1.35); opacity: .6; } }
//     .dl-arrow { display:inline-block; animation: wiggle 1.2s ease-in-out infinite; }
//     @keyframes wiggle { 0%,100% { transform: translateX(0) rotate(0deg); } 25% { transform: translateX(1px) rotate(3deg); } 75% { transform: translateX(-1px) rotate(-3deg); } }

//     /* ===== Reviews ===== */
//     .hide-scrollbar::-webkit-scrollbar { display: none; }

//     /* ===== FAQ (fade, no blinking) ===== */
//     .faq-wrap{
//       background:
//         radial-gradient(900px 380px at 10% -5%, #eef5ff 0%, transparent 60%),
//         radial-gradient(700px 300px at 90% -10%, #f3ecff 0%, transparent 55%),
//         #f9fbff;
//       border:1px solid #e8eef6;
//       border-radius:16px;
//       padding:40px 18px;
//     }
//     .faq-header{ text-align:center; margin-bottom:18px; }
//     .faq-title{ font-size: clamp(24px,3vw,32px); margin:0 0 8px; color:#0f172a; }
//     .faq-sub{ color:#64748b; margin:0; }
//     .faq-list{ max-width: 900px; margin: 16px auto 0; display:grid; gap:12px; }
//     .faq-item{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; box-shadow:0 8px 20px rgba(2,6,23,.05); overflow:hidden; }
//     .faq-q{ width:100%; background:transparent; border:none; text-align:left; padding:16px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; gap:10px; }
//     .faq-q:hover{ background:#f8fafc; }
//     .q-text{ color:#0f172a; font-size:15px; font-weight:bold }
//     .chev{ transition: transform .25s ease; font-size:14px; color:#64748b; }
//     .faq-item.open .chev{ transform: rotate(180deg); }
//     .faq-a-fade{ overflow: hidden; max-height: 0; opacity: 0; transform: translateY(-4px);
//       transition: max-height .32s ease, opacity .22s ease, transform .22s ease; background: linear-gradient(180deg,#fff, #fbfdff); border-top:1px dashed #e7edf6; }
//     .faq-a-fade.show{ max-height: 600px; opacity: 1; transform: translateY(0); }
//     .faq-a{ padding:14px 16px 16px; color:#334155; font-size:14px; line-height:1.6; }

//     /* Small tweak so hero doesn’t overgrow on tiny phones */
//     @media (max-width: 480px){
//       .hero { min-height: 46vh; }
//     }
//   `;

//   return (
//     <>
//       <style>{styles}</style>
//       <Navbar />

//       {/* HERO */}
//       <section className="hero">
//         <div className="hero-overlay">
//           <h1>
//             Easiest Way <br /> To Manage your Hostel
//           </h1>
//           <p className="hero-sub">
//             Book{" "}
//             <strong>
//               <i>DAY-WISE STAYS</i>
//             </strong>{" "}
//             in verified PGs/Hostels. Pay only for the days you stay.
//           </p>
//           <div className="demo-btn-wrap">
//             <Link
//               className="mt-3"
//               to="/contact"
//               style={{
//                 display: "inline-block",
//                 marginTop: 24,
//                 background: "#e64a64",
//                 color: "#fff",
//                 padding: "12px 26px",
//                 borderRadius: 999,
//                 fontWeight: 600,
//                 textDecoration: "none",
//                 fontSize: 16,
//                 boxShadow: "0 8px 20px rgba(230,74,100,.25)",
//               }}
//             >
//               Book a Demo
//             </Link>
//           </div>
//         </div>
//       </section>

//       {/* ABOUT SECTION */}
//       <section className="section">
//         <div className="container-narrow grid-2">
//           <div>
//             <h2>DCM's Hostel Management App</h2>
//             <p>
//               A Hostel Management App is a digital platform to manage hostel operations like room allotment,
//               tenant records, payments, notices, and complaints — all in one place. It replaces manual registers
//               and scattered files with an easy-to-use system.
//             </p>
//             <ul className="bullets">
//               <li>Smart dashboard to see overall information</li>
//               <li>Room allotment and tenant records</li>
//               <li>Online payments and auto receipts</li>
//               <li>Complaints and maintenance management</li>
//               <li>Broadcasting important notices</li>
//               <li>Tenant registration with ID proof storage</li>
//             </ul>
//           </div>
//           <div className="text-center">
//             <img
//               src="assets/images/hostelapp/hostel3.jpg"
//               alt="Hostel Management Illustration"
//               className="side-img"
//               loading="lazy"
//             />
//           </div>
//         </div>
//       </section>

      

//       {/* WHY CHOOSE */}
//             <h2 className="section-heading text-center mt-2">Why choose us?</h2>
//             <div className="cards-grid">
//               {testimonials.map((t, i) => (
//                 <div className="feature-card" key={i}>
//                   <div className="feature-card__icon">
//                     <span className="fi-icon">{t.icon}</span>
//                   </div>
//                   <h3 className="feature-card__title">{t.title}</h3>
//                   <p className="feature-card__desc">{t.desc}</p>
//                   <div className="feature-card__spacer" />
//                   <Link className="feature-card__cta" to="/services">
//                     Learn More
//                   </Link>
//                 </div>
//               ))}
//             </div>
            
//               {/* DAY-WISE FEATURE */}
//       <section className="daywise">
//         <div className="daywise-wrap">
//           <div className="daywise-img-wrap">
//             <img
//               className="daywise-img"
//               src="assets/images/hostelapp/hostel4.jpg"
//               alt="Day-wise booking illustration"
              
//               loading="lazy"
//             />
//           </div>
//           <div className="daywise-content">
//             <h2>Stay by the Day — Simple, Flexible, Affordable</h2>
//             <div className="daywise-high">
//               <span className="chip">Only pay for stayed days</span>
//               <span className="chip">Perfect for 1–30 day plans</span>
//               <span className="chip">Instant confirmation</span>
//             </div>
//             <ul className="daywise-points">
//               <li>
//                 <span className="checkdot" />
//                 Pick your check-in/check-out and get live availability
//                 instantly.
//               </li>
//               <li>
//                 <span className="checkdot" />
//                 No monthly lock-in. Extend anytime if your plan changes.
//               </li>
//               <li>
//                 <span className="checkdot" />
//                 Digital receipts, verified listings, and 24/7 support.
//               </li>
//             </ul>
//             <div className="daywise-cta">
//               <Link
//               className="mt-3"
//               to="/rooms"
//               style={{
//                 display: "inline-block",
//                 marginTop: 24,
//                 background: "#e64a64",
//                 color: "#fff",
//                 padding: "12px 26px",
//                 borderRadius: 999,
//                 fontWeight: 600,
//                 textDecoration: "none",
//                 fontSize: 16,
//                 boxShadow: "0 8px 20px rgba(230,74,100,.25)",
//               }}
//             >
//               Explore day-wise stays
//             </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* HOSTEL INFO */}
//       <section className="hostel-section">
//         <div className="hostel-container">
//           <div>
//             <h2
//               className="fw-bold mb-3"
//               style={{ fontSize: "clamp(20px,3.2vw,28px)" }}
//             >
//               Hostel Management Project
//             </h2>
//             <p>
//               Affordable, safe, and comfortable living with modern facilities.
//             </p>
//             <div className="hostel-feature">
//               <div className="icon-circle">
//                 <FaBed />
//               </div>
//               <div>
//                 <h5>500+ Hostel Subscriptions</h5>
//                 <p>Spacious and well-furnished rooms.</p>
//               </div>
//             </div>
//             <div className="hostel-feature">
//               <div className="icon-circle">
//                 <FaUsers />
//               </div>
//               <div>
//                 <h5>Friendly Community</h5>
//                 <p>Meet new people in a social environment.</p>
//               </div>
//             </div>
//             <div className="hostel-feature">
//               <div className="icon-circle">
//                 <FaShieldAlt />
//               </div>
//               <div>
//                 <h5>Secure & Legit</h5>
//                 <p>24/7 security, CCTV, and safety measures.</p>
//               </div>
//             </div>
//           </div>
//           <div className="text-center">
//             <img
//               className="img-fluid rounded-4 benefits-phone"
//               src="assets/images/hostelapp/hostel2.jpg"
//               alt="Hostel"
//               width="600"
//               height="400"
//               loading="lazy"
//             />
//           </div>
//         </div>
//       </section>

//       {/* PRODUCTS */}
//       <section className="product-section">
//         <div className="container">
//           <h2
//             className="text-center fw-bold mb-4"
//             style={{ fontSize: "clamp(20px,3.2vw,28px)" }}
//           >
//             Features for Smarter Hostel Management
//           </h2>

//           {productBlocks.map((b, idx) => (
//             <div
//               key={idx}
//               className={`row align-items-center mt-5 mb-5 ${
//                 idx % 2 === 1 ? "flex-md-row-reverse" : ""
//               }`  }
//             >
//               <div className="col-md-6 text-center mb-md-0 ">
//                 <div className="phone-mockup-wrap">
//                   <img
//                     src={b.img}
//                     alt={b.title}
//                     className="img-fluid phone-mockup"
//                     width="360"
//                     height="720"
//                     loading="lazy"
//                   />
//                 </div>
//               </div>
//               <div className="col-md-6">
//                 <h3
//                   className="fw-bold"
//                   style={{ fontSize: "clamp(18px,2.8vw,24px)" }}
//                 >
//                   {b.title}
//                 </h3>
//                 <p className="mt-2">{b.desc}</p>
//                 <ul className="list-unstyled mt-3 product-bullets">
//                   {b.bullets.map((li, i) => (
//                     <li key={i}>✅ {li}</li>
//                   ))}
//                 </ul>
//                 <Link
//                   to={b.cta.to}
//                   className="mt-3"
//                   style={{
//                     display: "inline-block",
//                     marginTop: 24,
//                     background: "#e64a64",
//                     color: "#fff",
//                     padding: "12px 26px",
//                     borderRadius: 999,
//                     fontWeight: 600,
//                     textDecoration: "none",
//                     fontSize: 16,
//                     boxShadow: "0 8px 20px rgba(230,74,100,.25)",
//                   }}
//                 >
//                   {b.cta.label}
//                 </Link>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Extra Highlight */}
//       <div
//         style={{
//           marginTop: "40px",
//           padding: "20px",
//           textAlign: "center",
//           background: "linear-gradient(135deg, #0b1f46, #1f3b77)",
//           color: "white",
//           borderRadius: "12px",
//           boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
//         }}
//         className="container"
//       >
//         <h2 style={{ marginBottom: "10px", fontSize: "clamp(18px,3vw,24px)" }}>
//           ✨ Special Facility ✨
//         </h2>
//         <p style={{ fontSize: "clamp(14px,2.8vw,18px)", fontWeight: 600 }}>
//           We also provide{" "}
//           <span style={{ color: "#fff700" }}>Day-Wise Room Booking</span> feature for
//           tenants who need short-term stays!
//         </p>
//       </div>

//         <section
//           className={`phone-feature-showcase ${reveal ? "reveal-on" : ""}`}
//           ref={phoneSectionRef}
//         >
//           <div className="circle-bg" />
//           <div className="circle-bg" />
//           <div className="circle-bg" />

//           <div className="container position-relative">
//             <h3 className="phone-feature-heading">Single Application for all</h3>

//             <div className="phone-center">
//               <img
//                 src="assets/images/hostelapp/student.png"
//                 alt="Student Dashboard"
//                 className="phone-mockup-main"
//                 loading="lazy"
//               />
//             </div>

//             {phoneFeatures.map((f, idx) => {
//               const positions = [
//                 "left top",
//                 "right top",
//                 "left bottom",
//                 "right bottom",
//               ];
//               return (
//                 <div
//                   key={idx}
//                   className={`feature-bubble ${positions[idx]}`}
//                   style={{ transitionDelay: reveal ? `${0.15 * idx}s` : "0s" }}
//                 >
//                   <div className="bubble-icon">{f.icon}</div>
//                   <div>
//                     <h5>{f.title}</h5>
//                     <p>{f.desc}</p>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </section>

//       {/* Reviews with auto horizontal scroll */}
//       <section style={{ padding: "4rem 0", background: "#f9f9f9" }}>
//         <h2
//           style={{
//             textAlign: "center",
//             marginBottom: "2rem",
//             color: "#002244",
//             fontSize: "clamp(20px,3vw,28px)",
//           }}
//         >
//           What Our Users Say
//         </h2>
//         <div
//           ref={scrollRef}
//           style={{
//             display: "flex",
//             overflowX: "auto",
//             scrollSnapType: "x mandatory",
//             scrollBehavior: "smooth",
//             gap: "1rem",
//             padding: "0 1rem",
//             scrollbarWidth: "none",
//             msOverflowStyle: "none",
//           }}
//           className="hide-scrollbar"
//           aria-label="User Reviews"
//         >
//           {reviews.map(({ name, role, review }, idx) => (
//             <div
//               key={idx}
//               style={{
//                 flex: "0 0 320px",
//                 scrollSnapAlign: "start",
//                 background: "#fff",
//                 borderRadius: "10px",
//                 padding: "1.5rem",
//                 boxShadow:
//                   idx === currentIndex
//                     ? "0 8px 30px rgba(0,0,0,0.2)"
//                     : "0 2px 10px rgba(0,0,0,0.1)",
//                 transition: "box-shadow 0.3s ease",
//                 display: "flex",
//                 flexDirection: "column",
//                 justifyContent: "space-between",
//                 minHeight: "180px",
//                 boxSizing: "border-box",
//               }}
//             >
//               <p
//                 style={{
//                   fontStyle: "italic",
//                   marginBottom: "1.5rem",
//                   color: "#444",
//                   fontSize: "1.05rem",
//                 }}
//               >
//                 "{review}"
//               </p>
//               <div>
//                 <strong style={{ color: "#002244", fontSize: "1.05rem" }}>
//                   {name}
//                 </strong>
//                 <br />
//                 <small style={{ color: "#666" }}>{role}</small>
//               </div>
//             </div>
//           ))}
//         </div>
        
//       </section>
//       {/* <ReviewCarousel/> */}

//       {/* Subscription section */}
//       <SubscriptionQueue />

//       {/* Hostel FAQ */}
//       <HostelFAQ />

//       {/* Spacer for sticky CTA */}
//       <div style={{ height: showStickyCTA ? 90 : 0 }} />

//       {/* Sticky Download Button */}
//       {showStickyCTA && (
//         <div
//           className="sticky-cta"
//           role="region"
//           aria-label="Download app call-to-action"
//         >
//           <Link to="/download" className="dl-btn" aria-label="Download Now">
//              Download Now
//           </Link>
//         </div>
//       )}

//       <Footer />
//     </>
//   );
//   }

//   export default Home;

//   /* ===================== SUBSCRIPTION CAROUSEL ===================== */
//   function SubscriptionQueue() {
//     const [head, setHead] = useState(0);
//     const [billing, setBilling] = useState("monthly");
//     const [entered, setEntered] = useState(false);

//     const plans = useMemo(
//       () => [
//         {
//           id: 1,
//           name: "Basic Plan",
//           monthly: 499,
//           yearly: 499 * 12,
//           features: ["Room Allocation", "Meal Management", "View Notices"],
//         },
//         {
//           id: 2,
//           name: "Standard Plan",
//           monthly: 999,
//           yearly: 999 * 12,
//           features: [
//             "Room Allocation",
//             "Meal Management",
//             "View Notices",
//             "Attendance Tracking",
//             "Visitor Records",
//           ],
//           popular: true,
//         },
//         {
//           id: 3,
//           name: "Premium Plan",
//           monthly: 1499,
//           yearly: 1499 * 12,
//           features: [
//             "Everything in Standard",
//             "Online Payments",
//             "Detailed Reports",
//             "Priority Support",
//           ],
//         },
//       ],
//       []
//     );

//     useEffect(() => {
//       const id = setInterval(() => setHead((h) => (h + 1) % plans.length), 4000);
//       return () => clearInterval(id);
//     }, [plans.length]);

//     useEffect(() => {
//       const timer = setTimeout(() => setEntered(true), 200);
//       return () => clearTimeout(timer);
//     }, []);

//     const CARD_W = 360;
//     const CARD_H = 460;
//     const SHIFT = 240;

//     const getStyle = (idx) => {
//       const n = plans.length;
//       const offset = (idx - head + n) % n;

//       const base = {
//         position: "absolute",
//         top: 0,
//         left: "50%",
//         width: `min(${CARD_W}px, 92vw)`,
//         height: `${CARD_H}px`,
//         transformOrigin: "50% 50%",
//         transition: "transform 480ms ease, opacity 480ms ease, filter 480ms ease, box-shadow 480ms ease",
//         willChange: "transform, opacity, filter, box-shadow",
//         pointerEvents: "auto",
//         opacity: entered ? 1 : 0,
//         transform: entered ? "" : "translateX(-50%) translateY(40px) scale(0.9)",
//       };

//       if (!entered) return base;

//       if (offset === 0) {
//         return { ...base, transform: "translateX(-50%) translateY(0) scale(1.02)", zIndex: 3, opacity: 1 };
//       }
//       if (offset === 1) {
//         return { ...base, transform: `translateX(calc(-50% + ${SHIFT}px)) translateY(12px) scale(0.96)`, zIndex: 2, opacity: 0.96 };
//       }
//       return { ...base, transform: `translateX(calc(-50% - ${SHIFT}px)) translateY(18px) scale(0.94)`, zIndex: 1, opacity: 0.9 };
//     };

//     const priceLabel = (p) => (billing === "monthly" ? `₹${p.monthly}/mo` : `₹${p.yearly}/yr`);

//     return (
//       <section className="subq-wrap">
//         <style>{`
//           .subq-wrap {
//             border-radius: 20px;
//             padding: 56px 16px 64px;
//             position: relative;
//             overflow: hidden;
//             background:
//               radial-gradient(1200px 500px at 20% -20%, #fff 0%, transparent 60%),
//               radial-gradient(900px 400px at 90% -10%, #fff 0%, transparent 55%),
//               #fff;
//             border: 1px solid #e5ecf7;
//           }
//           .subq-title { text-align: center; margin-bottom: 8px; position: relative; z-index: 5; }
//           .subq-title h2 { margin: 0 0 10px; font-size: clamp(26px, 3.2vw, 36px); color: #0f172a; }
//           .subq-title p { margin: 0 auto; color: #617188; max-width: 680px; font-size: 15px; }
//           .billing-toggle { margin: 18px auto 0; display: inline-flex; gap: 6px; background: rgba(255,255,255,.9);
//             border: 1px solid #e2e8f0; border-radius: 999px; padding: 5px; box-shadow: 0 10px 24px rgba(2,6,23,.06); }
//           .bt-btn { border: none; background: transparent; padding: 9px 16px; border-radius: 999px; font-size: 13px; color: #475569; cursor: pointer; transition: background .25s ease, color .25s ease; }
//           .bt-btn.active { background: linear-gradient(180deg,#3b82f6,#2563eb); color:#fff; }

//           .subq-stage { position: relative; height: ${CARD_H + 12}px; max-width: 1100px; margin: 24px auto 0; }
//           .plan { background: #fff; border: 1px solid #e6e9f1; border-radius: 18px; box-shadow: 0 20px 45px rgba(15,23,42,.08); display: flex; flex-direction: column; padding: 20px; }
//           .plan.at-front{ box-shadow: 0 30px 70px rgba(37,99,235,.15); }
//           .plan.popular .ribbon{ position:absolute; top:-13px; left:18px; background: linear-gradient(90deg,#3b82f6,#8b5cf6);
//             color:#fff; font-size:11px; font-weight:900; padding:6px 10px; border-radius:999px; }
//           .p-name { font-weight: 900; font-size: 19px; color: #0f172a; }
//           .p-sub  { color: #6b7280; font-size: 13px; margin-top: 2px; }
//           .p-price { margin: 14px 0 8px; font-weight: 900; font-size: 34px; background: linear-gradient(90deg,#0ea5e9,#2563eb 60%, #7c3aed);
//             -webkit-background-clip: text; color: transparent; }
//           .p-feats { list-style: none; padding: 0; margin: 10px 0 16px; display: grid; gap: 10px; color: #1f2937; font-size: 14px; flex: 1 1 auto; }
//           .p-feats li { display:flex; gap:10px; align-items:center; }
//           .tick { width: 18px; height: 18px; display:grid; place-items:center; border-radius:6px; background: #eaf6ef; color:#16a34a; font-size:12px; }
//           .p-cta { margin-top: auto; display: inline-block; width: 100%; padding: 12px; border-radius: 12px; background: linear-gradient(135deg,#173777, #1441a4) ;
//             color: #fff; border: none; font-weight: 900; cursor: pointer; }

//           /* Better stacking on tiny screens */
//           @media (max-width: 520px){
//             .subq-stage { height: ${CARD_H * 1.15}px; }
//           }
//         `}</style>

//         <div className="subq-title">
//           <h2>Our Plans</h2>
//           <p>Choose the plan that's right for you</p>
//           <div className="billing-toggle" role="tablist" aria-label="Billing frequency">
//             <button
//               className={`bt-btn ${billing === "monthly" ? "active" : ""}`}
//               onClick={() => setBilling("monthly")}
//               role="tab"
//               aria-selected={billing === "monthly"}
//             >
//               Monthly
//             </button>
//             <button
//               className={`bt-btn ${billing === "yearly" ? "active" : ""}`}
//               onClick={() => setBilling("yearly")}
//               role="tab"
//               aria-selected={billing === "yearly"}
//             >
//               Yearly
//             </button>
//           </div>
//         </div>

//         <div className="subq-stage" aria-live="polite">
//           {plans.map((p, i) => {
//             const style = getStyle(i);
//             const atFront = i === head;
//             return (
//               <article
//                 key={p.id}
//                 className={`plan ${atFront ? "at-front" : ""} ${p.popular ? "popular" : ""}`}
//                 style={style}
//                 onClick={() => setHead(i)}
//                 role="button"
//                 aria-label={`${p.name}, ${priceLabel(p)}`}
//               >
//                 {p.popular && <div className="ribbon">Most Popular</div>}
//                 <div className="p-name">{p.name}</div>
//                 {p.popular && <div className="p-sub">Best for teams</div>}
//                 <div className="p-price">{priceLabel(p)}</div>
//                 <ul className="p-feats">
//                   {p.features.map((f) => (
//                     <li key={f}><span className="tick">✓</span>{f}</li>
//                   ))}
//                 </ul>
//                 <button className="p-cta">
//                   <Link to="/contact" style={{ color: "#fff", textDecoration: "none" }}>Get in Touch</Link>
//                 </button>
//               </article>
//             );
//           })}
//         </div>
//       </section>
//     );
//   }

//   /* ===================== FAQ ===================== */
//   function HostelFAQ() {
//     const [openId, setOpenId] = useState(null);

//     const faqs = useMemo(
//       () => [
//         {
//           id: "dashboard-overview",
//           q: "What can I see on the Admin Dashboard?",
//           a: "Key metrics at a glance: total tenants, available rooms, pending/paid amounts, today's check-ins/outs, recent complaints, notification status, and quick actions (add staff, post notices).",
//         },
//         {
//           id: "payments-total-due",
//           q: "How do I see how much a tenant has paid in total and pending?",
//           a: "Open Tenant → Payments → Ledger. It shows billed, paid, discounts, refunds, and the live due amount. You can filter by month or full academic year.",
//         },
//         {
//           id: "notifications-send",
//           q: "How do I send notices to tenants?",
//           a: "Go to Notifications → Compose. Select recipients (all tenants, block/room, or specific users), write the message, attach an optional image, and send. It appears in the app and via push if enabled.",
//         },
//         {
//           id: "complaints-view",
//           q: "Where do I see complaints raised by tenants?",
//           a: "Open Complaints → All. Filter by status (Open, In-Progress, Resolved), category (Plumbing, Power, Cleanliness, etc.), and assign to staff with due dates.",
//         },
//         {
//           id: "tenant-app-capabilities",
//           q: "What can tenants do in the mobile app?",
//           a: "Tenants can make payments, view dues & receipts, check the food menu, receive notices, raise complaints with photos, download documents, and update basic profile details.",
//         },
//         {
//           id: "general-data-backup",
//           q: "Is data backed up and secure?",
//           a: "Yes. Data is encrypted in transit and backed up daily. Use Settings → Export if you want your own backup copies in CSV/PDF.",
//         },
//       ],
//       []
//     );

//     useEffect(() => {
//       const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
//       if (hash && hash.startsWith("faq-")) {
//         const id = hash.slice(4);
//         const exists = faqs.find((f) => f.id === id);
//         if (exists) {
//           setTimeout(() => setOpenId(id), 50);
//           const el = document.getElementById(`faq-${id}`);
//           if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
//         }
//       }
//     }, [faqs]);

//     const Item = ({ item }) => {
//       const isOpen = openId === item.id;
//       const toggle = () => setOpenId(isOpen ? null : item.id);
//       return (
//         <div className={`faq-item ${isOpen ? "open" : ""}`} id={`faq-${item.id}`}>
//           <button className="faq-q" onClick={toggle} aria-expanded={isOpen}>
//             <span className="q-text">{item.q}</span>
//             <span className="chev" aria-hidden>▾</span>
//           </button>
//           <div className={`faq-a-fade ${isOpen ? "show" : ""}`}>
//             <div className="faq-a">
//               <p>{item.a}</p>
//             </div>
//           </div>
//         </div>
//       );
//     };

//     return (
//       <section className="faq-wrap" aria-labelledby="faq-title">
//         <div className="faq-header">
//           <h2 id="faq-title" className="faq-title">FAQs — Hostel Management</h2>
//           <p className="faq-sub">Quick answers to the most important things admins and tenants do.</p>
//         </div>
//         <div className="faq-list">
//           {faqs.map((item) => <Item key={item.id} item={item} />)}
//         </div>
//       </section>
//     );
//   }












// src/pages/Home.jsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FaCalendarAlt, FaHeadset, FaBed, FaDownload,FaUserCircle, FaUtensils, FaRupeeSign, FaStar, FaRegStar } from "react-icons/fa";

function Home2() {

    const navigate = useNavigate();
    
      const [currentIndex, setCurrentIndex] = useState(0);
      const scrollRef = useRef(null);

        const reviews = [
  {
    name: "Sai Kumar Reddy",
    role: "Student",
    review:
      "This app simplified my hostel stay. Easy bookings and instant payment receipts save a lot of time.",
    rating: 5,
    date: "2025-01-12",
    avatar: "https://i.pravatar.cc/100?img=11",
  },
  {
    name: "Lakshmi Prasanna",
    role: "Warden",
    review:
      "Tenant management is much easier now. I can allot rooms and track occupancy in just a few clicks.",
    rating: 4,
    date: "2025-02-03",
    avatar: "https://i.pravatar.cc/100?img=32",
  },
  {
    name: "Raghavendra Babu",
    role: "Admin",
    review:
      "The dashboards are very detailed. Reports and reconciliation are accurate and help in audits.",
    rating: 5,
    date: "2025-03-22",
    avatar: "https://i.pravatar.cc/100?img=45",
  },
  {
    name: "Keerthana Devi",
    role: "Student",
    review:
      "I love the real-time mess menu updates and reminders. Hostel life is more organized now.",
    rating: 4,
    date: "2025-04-08",
    avatar: "https://i.pravatar.cc/100?img=56",
  },
  {
    name: "Venkatesh Reddy",
    role: "Warden",
    review:
      "Complaint tracking is transparent, and I can resolve issues quickly. Tenants are happier.",
    rating: 5,
    date: "2025-04-27",
    avatar: "https://i.pravatar.cc/100?img=65",
  },
  {
    name: "Anusha Konidela",
    role: "Admin",
    review:
      "With digital KYC and police verification built-in, the compliance process is smoother.",
    rating: 4,
    date: "2025-05-14",
    avatar: "https://i.pravatar.cc/100?img=70",
  },
];

    
      useEffect(() => {
        const node = phoneSectionRef.current;
        if (!node) return;
        const io = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setReveal(true);
              io.unobserve(entry.target);
            }
          },
          { root: null, rootMargin: "0px 0px -20% 0px", threshold: 0.5 }
        );
        io.observe(node);
        return () => io.disconnect();
      }, []);
    
      useEffect(() => {
        const kick = () => {
          if (!phoneSectionRef.current) return;
          const rect = phoneSectionRef.current.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.85) setReveal(true);
        };
        window.addEventListener("load", kick);
        kick();
        return () => window.removeEventListener("load", kick);
      }, []);

      useEffect(() => {
        const scrollContainer = scrollRef.current;
        if (!scrollContainer) return;
        const cardWidth = 320 + 16;
    
        const scrollToIndex = (index) => {
          scrollContainer.scrollTo({ left: index * cardWidth, behavior: "smooth" });
        };
    
        scrollToIndex(currentIndex);
        const interval = setInterval(() => {
          setCurrentIndex((prevIndex) => {
            const nextIndex = (prevIndex + 1) % reviews.length;
            scrollToIndex(nextIndex);
            return nextIndex;
          });
        }, 3500);
        return () => clearInterval(interval);
      }, [currentIndex]);
    
  const testimonials = [
    {
      title: "Day-wise Stay Booking",
      desc: (
        <>
          Pay only for the days you actually stay.<br />
          Perfect for interviews, exams, and short trips.<br />
          Extend or cut short anytime — zero lock-in.<br />
          Instant confirmation and digital receipts.
        </>
      ),
      icon: <FaCalendarAlt />,
    },
    {
      title: "24/7 Support",
      desc: (
        <>
          Help for bookings, payments, and emergencies.<br />
          Quick FAQs for common issues.<br />
          Priority escalation for safety matters.<br />
          Friendly human support when you need it.
        </>
      ),
      icon: <FaHeadset />,
    },
    {
      title: "Room & Bed Management",
      desc: (
        <>
          Manage room and bed availability.<br />
          Assign beds to tenants.<br />
          Track occupancy.<br />
          Instant confirmation and digital receipts.<br />
        </>
      ),
      icon: <FaBed />,
    },
  ];

  const productBlocks = [
    {
      title: "Admin Application",
      desc:
        "The Admin App gives full visibility into hostel operations — all from a single dashboard. Admins can monitor activities, configure hostel settings, manage staff, and streamline communication with every stakeholder in real-time. Designed to ensure smooth governance, improved efficiency, and quick decision-making.",
      bullets: [
        "Support Deans, Directors, Wardens & Caretakers",
        "Real-time operational monitoring",
        "Approvals, Alerts, Notifications",
      ],
      img: "assets/images/hostelapp/dashboard.png",
      cta: { label: "Get A Live Demo", to: "/contact" },
    },
    {
      title: "Tenant Application",
      desc:
        "The Tenant App empowers residents with complete self-service tools. From booking rooms to making online payments, raising complaints, and tracking services — everything is just a tap away. It reduces dependency on wardens, provides transparency, and ensures students always have support at their fingertips.",
      bullets: [
        "Easy booking & room allocation",
        "Pay rent online (UPI / NetBanking)",
        "Instant PDF receipts",
        "Raise complaints & track status",
      ],
      img: "assets/images/hostelapp/student.png",
      cta: { label: "Try Tenant App", to: "/contact" },
    },
    {
      title: "Reports in Admin",
      desc:
        "Create clarity with built-in reports. Track occupancy, payments, complaints and more with visual dashboards and exportable summaries.",
      bullets: [
        "Occupancy & movement insights",
        "Approve workflow requests",
        "Broadcast announcements",
        "Security & audit logs",
      ],
      img: "assets/images/hostelapp/report1.png",
      cta: { label: "See How It Works", to: "/contact" },
    },
  ];

  const phoneFeatures = [
      { title: "Total Beds & Vacancy", desc: "Monitor filled beds and live vacancy to plan allotments quickly.", icon: <FaBed /> },
      { title: "Tenant Profile", desc: "All resident details, contacts, and quick actions in one place.", icon: <FaUserCircle /> },
      { title: "Mess Menu & Notices", desc: "Daily menu and announcements delivered in-app, always up to date.", icon: <FaUtensils /> },
      { title: "Payments & History", desc: "Pay rent online, download receipts, and view full ledger history.", icon: <FaRupeeSign /> },
    ];

  // Hide sticky CTA when footer is visible
  const [hideCta, setHideCta] = useState(false);
  const footerSentinelRef = useRef(null);
    const [reveal, setReveal] = useState(false);
    const phoneSectionRef = useRef(null);

  useEffect(() => {
    if (!footerSentinelRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setHideCta(entry.isIntersecting); // hide when footer (sentinel) is on screen
      },
      { root: null, threshold: 0.01 }
    );
    obs.observe(footerSentinelRef.current);
    return () => obs.disconnect();
  }, []);

  const styles = `
    body { background:#fdfdfd; }

    /* ===== HERO WITH IMAGE (Left-aligned text + better mobile fit) ===== */
    .hero {
      position:relative;
      background-image: url("assets/images/hostelapp/hostel7.jpg"); 
      background-repeat: no-repeat;
      background-size: cover;                 
      background-position: center;            
      min-height: 30vh;
      display:flex;
      align-items:flex-center;                   
      justify-content:flex-start;             
      color:#fff;
      text-align: center;                       
    }
    .hero::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.48), rgba(0,0,0,.30)); }
    .hero-overlay {
      position:relative; z-index:1;
      width:100%; max-width:1100px;
      display:flex; flex-direction:column; gap:10px;
      align-items:flex-start;                 
      margin-left: clamp(4px, 4vw, 40px);     
      padding-left: 50px;
    }
    .hero h1 { font-size: clamp(26px, 4vw, 44px); margin-bottom:.25rem; line-height:1.15; }
    .hero-sub { opacity:.98; max-width:760px; font-size: clamp(14px, 2.4vw, 18px); }

    @media (max-width: 768px){
      .hero {
        min-height: 48vh;                     
        padding: 24px 0px;
        background-position: center top;      
      }
      .hero-overlay { margin-left: 2px; }
      .hero h1 { font-size: clamp(24px, 5.5vw, 34px); }
      .hero-sub { font-size: clamp(13.5px, 3.6vw, 16px); max-width: 92%; }
    }

    .hero-overlay {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 1100px;
      display: flex;
      flex-direction: column;
      gap: 14px;             
      align-items: flex-start; 
      margin-left: clamp(16px, 6vw, 60px);
    }

    .hero-overlay h1,
    .hero-overlay .hero-sub,
    .hero-overlay .demo-btn-wrap {
      text-align: left;
      width: auto;
    }

    /* ===== CONTENT ===== */
    .section { padding: 52px 20px; background:#fff; }
    .section.alt { background:#f8fafc; }
    .container-narrow { max-width:1100px; margin:0 auto; }
    .section h2 { font-size: clamp(22px, 3.4vw, 30px); color:#0f172a; margin-bottom: 16px; }
    .section p { color:#374151; font-size: 16px; line-height: 1.6; }
    .grid-2 { display:grid; grid-template-columns: 1.1fr 0.9fr; gap: 28px; align-items:center; }
    @media (max-width: 992px){ .grid-2 { grid-template-columns:1fr; } }
    .section img.side-img{
      width:100%; max-width:520px; border-radius: 16px;
      box-shadow: 0 10px 30px rgba(2,6,23,.12); border: 1px solid #e5e7eb; object-fit: cover;
    }
    .bullets { margin: 12px 0 0; padding-left: 18px; }
    .bullets li { margin-bottom: 6px; color:#374151; }

    /* ===== FEATURE CARDS ===== */
    .section-heading { margin: 8px 0 0; text-align:center; color:#374151; font-size: clamp(22px, 3.4vw, 30px); }
    .cards-grid { max-width:1200px; margin: 0 auto; display:grid; gap:22px; padding:28px 20px 40px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
    .feature-card {
      --radius: 20px; --bg1: #ffffff; --bg2: #f8fafc; --ring1: #93c5fd; --ring2: #a78bfa; --ring3: #f472b6;
      position: relative; border-radius: var(--radius); padding: 24px 20px; text-align: center; overflow: hidden;
      background: linear-gradient(var(--bg1), var(--bg1)) padding-box, conic-gradient(from 180deg at 50% 50%, var(--ring1), var(--ring2), var(--ring3), var(--ring1)) border-box;
      border: 1px solid transparent; box-shadow: 0 6px 18px rgba(2,6,23,.08);
      transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, background .35s ease;
      min-height: 340px; display: flex; flex-direction: column; justify-content: flex-start; align-items: stretch;
    }
    .feature-card::before { content: ""; position: absolute; inset: 0; z-index: 0;
      background: radial-gradient(120% 120% at 0% 0%, var(--bg2) 0%, transparent 60%), radial-gradient(130% 130% at 100% 0%, rgba(167,139,250,.15) 0%, transparent 55%), radial-gradient(140% 140% at 0% 100%, rgba(147,197,253,.15) 0%, transparent 55%); }
    .feature-card:hover { transform: translateY(-8px); box-shadow: 0 18px 44px rgba(2,6,23,.16); }
    .feature-card__icon { position: relative; z-index: 2; width: 70px; height: 70px; margin: 0 auto 12px; border-radius: 999px;
      background: linear-gradient(#fff, #fff) padding-box, conic-gradient(var(--ring1), var(--ring2), var(--ring3), var(--ring1)) border-box; border: 2px solid transparent; display: grid; place-items: center; box-shadow: 0 6px 16px rgba(157, 161, 175, 1);}
    .feature-card__icon .fi-icon { font-size: 24px; object-fit:contain; filter: drop-shadow(0 2px 6px rgba(0,0,0,.12)); }
    .feature-card__title { position:relative; z-index:2; margin-bottom:8px; color:#0f172a; font-weight:700; font-size: clamp(16px, 2.8vw, 20px); }
    .feature-card__desc { position:relative; z-index:2; color:#374151; font-size:.96rem; line-height:1.5; }
    .feature-card__spacer { flex:1 1 auto; }
    .feature-card__cta { position: relative; z-index: 2; align-self: center; margin-top: 14px; padding: 10px 18px; border-radius: 999px; background: #195cec; color: #fff; font-weight: 600; text-decoration: none; box-shadow: 0 6px 16px rgba(2,6,23,.15); opacity: 0; transform: translateY(8px); pointer-events: none; transition: opacity .25s ease, transform .25s ease, box-shadow .25s ease; }
    .feature-card:hover .feature-card__cta { opacity: 1; transform: translateY(0); pointer-events: auto; }

    /* ===== STICKY DOWNLOAD BUTTON ===== */
.sticky-cta {
  position: fixed;
  right: max(16px, env(safe-area-inset-right));
  bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 18px;
  border-radius: 999px;               /* rounded pill */
  background: linear-gradient(135deg,#173777, #1441a4);
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  letter-spacing: .2px;
  box-shadow: 0 14px 36px rgba(0,0,0,.22);
  border: 1px solid rgba(255,255,255,.35);
  backdrop-filter: saturate(120%) blur(6px);
  transition: transform .25s ease, box-shadow .25s ease, opacity .2s ease;
  transform: translateX(-50%);
}
.sticky-cta:hover {box-shadow: 0 18px 44px rgba(0,0,0,.28); }
.sticky-cta__icon { display:grid; place-items:center; font-size:18px; }
.sticky-cta.hidden { opacity: 0; pointer-events: none; transform: translateY(10px); }


    /* Make space at bottom so content isn’t covered by the sticky button */
    .sticky-cta-spacer { height: 84px; }

    @supports not (bottom: env(safe-area-inset-bottom)) {
      .sticky-cta { bottom: 16px; }
    }

      /* ===== DAY-WISE FEATURE ===== */
    .daywise { padding: 42px 20px; background:#fff; }
    .daywise-wrap { max-width:1200px; margin:0 auto; display:grid; grid-template-columns: 1.05fr .95fr; gap:28px; align-items:center; }
    @media (max-width: 992px){ .daywise-wrap { grid-template-columns: 1fr; } }
    .daywise-img-wrap { position:relative; display:flex; align-items:center; justify-content:center; padding:10px; }
    .daywise-img { width:100%; max-width:620px; border-radius:22px; border:1px solid #e5e7eb; box-shadow: 0 14px 40px rgba(2,6,23,.12); animation: floatY 4.5s ease-in-out infinite; object-fit: cover; }
    @media (max-width: 992px){ .daywise-img { max-width:100%; object-fit:cover } }
    @keyframes floatY { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
    .daywise-content h2 { margin-bottom:8px; color:#111827; font-size: clamp(20px, 3vw, 28px); }
    .daywise-high { display:flex; gap:10px; flex-wrap:wrap; margin:10px 0 16px; }
    .chip { background:#f1f5f9; border:1px solid #e2e8f0; color:#0f172a; border-radius:999px; padding:8px 12px; font-size:.9rem; }
    .daywise-points { margin:0; padding:0; list-style:none; color:#374151; font-size: clamp(14px, 2.4vw, 16px); }
    .daywise-points li { display:flex; gap:8px; align-items:flex-start; margin:10px 0; }
    .checkdot { width:20px; height:20px; border-radius:50%; background:#22c55e; flex:0 0 20px; margin-top:2px; box-shadow:0 0 0 3px #dcfce7 inset; }
    .daywise-cta { display:flex; gap:10px; flex-wrap:wrap; margin-top:16px; }
    .btn-solid { background:#111827; color:#fff; border:0; border-radius:12px; padding:12px 18px; cursor:pointer; transition: transform .15s ease, filter .15s ease; margin: 0 10px 0 0; }
    .btn-solid:hover { transform: translateY(-2px); filter: brightness(1.05); }
    .btn-ghost { background:#fff; color:#111827; border:1px solid #e5e7eb; border-radius:12px; padding:12px 18px; cursor:pointer; transition: transform .15s ease, background .15s ease; }
    .btn-ghost:hover { transform: translateY(-2px); background:#f8fafc; }
    
    /* ====== Benefits Section (Premium Styling) ====== */
.section.alt {
  background: linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%);
  position: relative;
  overflow: hidden;
}

/* Decorative gradient blobs */
.section.alt::before,
.section.alt::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.3;
}
.section.alt::before {
  width: 280px; height: 280px;
  background: #93c5fd;
  top: -80px; left: -120px;
}
.section.alt::after {
  width: 280px; height: 280px;
  background: #c084fc;
  bottom: -100px; right: -120px;
}

/* Section heading */
.section-heading {
  text-align: center;
  font-size: clamp(24px, 3.2vw, 36px);
  color: #0f172a;
  margin-bottom: 28px;
  letter-spacing: -0.5px;
  position: relative;
}
.section-heading::after {
  content: "";
  display: block;
  width: 80px;
  height: 4px;
  margin: 12px auto 0;
  border-radius: 2px;
  background: linear-gradient(90deg, #2563eb, #9333ea);
}

/* Benefit item container */
.hostel-feature {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 22px;
  padding: 14px 16px;
  border-radius: 14px;
  transition: transform .25s ease, box-shadow .25s ease;
}
.hostel-feature:hover {
  background: rgba(255,255,255,0.65);
  backdrop-filter: blur(10px) saturate(130%);
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(0,0,0,0.08);
}

/* Icon styles */
.icon-circle {
  flex: 0 0 52px;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg,#173777, #1441a4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 22px;
  box-shadow: 0 4px 12px rgba(0,0,0,.15);
  transition: transform .3s ease, box-shadow .3s ease;
}
.hostel-feature:hover .icon-circle {
  transform: scale(1.05) rotate(3deg);
  box-shadow: 0 6px 20px rgba(0,0,0,.18);
}

/* Text inside benefits */
.hostel-feature h5 {
  margin: 0 0 4px;
  font-size: 1.05rem;
  color: #111827;
}
.hostel-feature p {
  margin: 0;
  font-size: 0.92rem;
  color: #475569;
  line-height: 1.5;
}

/* Left image adjustments */
.section_img img {
  width: 100%;
  height: clamp(260px, 34vw, 380px);
  object-fit: cover;
  border-radius: 22px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 18px 40px rgba(0,0,0,.1);
  transition: transform .4s ease;
}
.section_img img:hover {
  transform: scale(1.03);
}

  /* ===== PRODUCT SECTION ===== */
    .product-section { padding: 56px 0 16px; background:#fff; }
    .product-section h2 { color:#0f172a; }
    @keyframes pFloat { 0%,100%{ transform:translateY(0)} 50%{ transform:translateY(-8px)} }
    .product-bullets { color:#374151; font-size:1rem; line-height:1.6; }
    .product-bullets li { margin-bottom: .5rem; }
    .phone-mockup-wrap{ position: relative; display: inline-block; }
    .phone-mockup{ position: relative; z-index: 1; max-width: 360px; width: 90%; margin: 0 auto; display: block; animation: pFloat 4s ease-in-out infinite; }

    
   /* HowItWorks.css - polished alignment version */

/* container */
.how-section {
  background: #0b1220;
  color: #fff;
  padding: 64px 18px 90px;
  font-family: "Poppins", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
}
.how-inner {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}
.how-title {
  font-size: clamp(28px, 3.8vw, 44px);
  font-weight: 800;
  margin: 0;
  letter-spacing: -0.6px;
}
.how-sub {
  margin: 10px 0 36px;
  color: rgba(255,255,255,0.75);
  font-size: clamp(14px, 1.8vw, 18px);
}

/* canvas + svg */
.how-canvas {
  position: relative;
  width: 100%;
  height: 220px; /* main canvas height */
  margin-top: 6px;
}
.how-path {
  position: absolute;
  inset: 0 0 0 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
  opacity: 0.95;
}

/* steps grid - 3 columns */
.how-steps {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
  height: 100%;
  align-items: start;
  padding: 0 44px; /* horizontal padding so content isn't flush */
  box-sizing: border-box;
}

/* each step centered within its column */
.how-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: 10px; /* baseline alignment */
  transition: transform .28s ease;
}

/* main circle */
.how-circle{
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #fff;
  color: #0b1220;
  font-weight: 800;
  display: grid;
  place-items: center;
  box-shadow: 0 14px 36px rgba(2,6,23,.35);
  margin-bottom: 16px;
}

/* titles & desc */
.how-step-title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}
.how-step-desc {
  margin: 0;
  font-size: 15px;
  color: rgba(255,255,255,0.82);
  max-width: 320px;
  line-height: 1.5;
}

/* --- critical alignment tweaks: move the whole step up or down so the circle sits on the curve --- */
/* Use CSS variables for quick tweaking */
.how-step-1 { --offset: 35px; transform: translateY(var(--offset)); }
.how-step-2 { --offset: 90px; transform: translateY(var(--offset)); }
.how-step-3 { --offset: 60px;  transform: translateY(var(--offset)); }

/* subtle hover */
.how-step:hover { transform: translateY(calc(var(--offset) - 8px)); }
.how-step:hover .how-circle { transform: scale(1.04); box-shadow: 0 18px 44px rgba(2,6,23,.45); }

/* responsive: stack and hide svg on small screens */
@media (max-width: 880px) {
  .how-canvas { height: auto; padding: 10px 0 0; }
  .how-path { display: none; }
  .how-steps {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 0 18px;
  }
  .how-step {
    transform: none !important;
    padding-top: 8px;
    align-items: center;
  }
  .how-circle { width: 60px; height: 60px; margin-bottom: 12px; }
  .how-step-desc { max-width: 480px; }
}


/* optional: tweak for very large screens */
@media (min-width: 1400px) {
  .how-circle { width: 84px; height: 84px; }
  .how-step-desc { max-width: 360px; }
}

     /* ===== PRODUCT SECTION ===== */
    .product-section { padding: 56px 0 16px; background:#fff; }
    .product-section h2 { color:#0f172a; }
    @keyframes pFloat { 0%,100%{ transform:translateY(0)} 50%{ transform:translateY(-8px)} }
    .product-bullets { color:#374151; font-size:1rem; line-height:1.6; }
    .product-bullets li { margin-bottom: .5rem; }
    .phone-mockup-wrap{ position: relative; display: inline-block; }
    .phone-mockup{ position: relative; z-index: 1; max-width: 360px; width: 90%; margin: 0 auto; display: block; animation: pFloat 4s ease-in-out infinite; }


  /* ===== PHONE FEATURE SHOWCASE ===== */
    .phone-feature-showcase{ position: relative; padding: 64px 20px; background: #f9fafb; overflow: hidden; text-align: center; }
    .phone-feature-heading { font-size: clamp(20px, 3.2vw, 28px); font-weight: 700; margin-bottom: 32px; color: #111827; }
    .circle-bg { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); border-radius: 50%; background: rgba(59,130,246,0.08); z-index: 0; animation: pulse 6s linear infinite; }
    .circle-bg:nth-child(1) { width: 260px; height: 260px; background: rgba(59,130,246,0.12); animation-delay: 0s; }
    .circle-bg:nth-child(2) { width: 420px; height: 420px; background: rgba(236,72,153,0.1); animation-delay: 2s; }
    .circle-bg:nth-child(3) { width: 600px; height: 600px; background: rgba(16,185,129,0.1); animation-delay: 4s; }
    @keyframes pulse {
      0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.8; }
      50% { transform: translate(-50%, -50%) scale(1.05); opacity: 0.4; }
      100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.8; }
    }
    .phone-mockup-main { max-width: 390px; width: 90%; margin: 0 auto; animation: pFloat 4s ease-in-out infinite; filter: drop-shadow(0 12px 26px rgba(2,6,23,.15)); position: relative; z-index: 2; }

    .feature-bubble{
      --blur: 10px;
      --card: rgba(255,255,255,.82);
      --ring1: #93c5fd; --ring2: #a78bfa; --ring3: #f472b6;
      position: absolute; display:flex; align-items:flex-start; gap:12px;
      max-width: 280px; padding: 16px 18px; border-radius: 16px;
      background: linear-gradient(var(--card), var(--card)) padding-box,
                  conic-gradient(from 180deg, var(--ring1), var(--ring2), var(--ring3), var(--ring1)) border-box;
      border: 1px solid transparent; box-shadow: 0 14px 40px rgba(2,6,23,.12);
      backdrop-filter: blur(var(--blur)); -webkit-backdrop-filter: blur(var(--blur));
      opacity: 0; transform: translateX(var(--startX)) scale(.98);
      transition: transform .8s cubic-bezier(.2,.8,.2,1), opacity .6s ease, box-shadow .25s ease;
      z-index: 3;
    }
    .feature-bubble:hover{ box-shadow: 0 20px 50px rgba(2,6,23,.18); transform: translateX(calc(var(--startX) * .2)) scale(1); }
    .bubble-icon{ width:38px; height:38px; border-radius:12px; display:grid; place-items:center; font-size:18px; background: #fff; box-shadow: 0 6px 14px rgba(2,6,23,.08); }
    .feature-bubble h5{ margin:0 0 6px; font-weight:700; color:#0f172a; font-size:1rem; }
    .feature-bubble p{ margin:0; color:#374151; font-size:.93rem; line-height:1.45; }
    .feature-bubble.left.top    { top: 16%; left: 6%;  --startX: -220px; }
    .feature-bubble.left.bottom { bottom: 14%; left: 6%; --startX: -220px; }
    .feature-bubble.right.top   { top: 16%; right: 6%; --startX: 220px; }
    .feature-bubble.right.bottom{ bottom: 14%; right: 6%;--startX: 220px; }
    .phone-feature-showcase.reveal-on .feature-bubble{ opacity: 1; transform: translateX(0) scale(1); }
    @media (max-width: 992px){
      .feature-bubble{ position: relative; left: auto; right: auto; top: auto; bottom: auto; margin: 14px auto 0; --startX: 0; width: min(92%, 520px); }
    }

    /* ===== Reviews ===== */
    .hide-scrollbar::-webkit-scrollbar { display: none; }


    /* ===== FAQ (fade, no blinking) ===== */
    .faq-wrap{
      background:
        radial-gradient(900px 380px at 10% -5%, #eef5ff 0%, transparent 60%),
        radial-gradient(700px 300px at 90% -10%, #f3ecff 0%, transparent 55%),
        #f9fbff;
      border:1px solid #e8eef6;
      border-radius:16px;
      padding:40px 18px;
    }
    .faq-header{ text-align:center; margin-bottom:18px; }
    .faq-title{ font-size: clamp(24px,3vw,32px); margin:0 0 8px; color:#0f172a; }
    .faq-sub{ color:#64748b; margin:0; }
    .faq-list{ max-width: 900px; margin: 16px auto 0; display:grid; gap:12px; }
    .faq-item{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; box-shadow:0 8px 20px rgba(2,6,23,.05); overflow:hidden; }
    .faq-q{ width:100%; background:transparent; border:none; text-align:left; padding:16px; display:flex; align-items:center; justify-content:space-between; cursor:pointer; gap:10px; }
    .faq-q:hover{ background:#f8fafc; }
    .q-text{ color:#0f172a; font-size:15px; font-weight:bold }
    .chev{ transition: transform .25s ease; font-size:14px; color:#64748b; }
    .faq-item.open .chev{ transform: rotate(180deg); }
    .faq-a-fade{ overflow: hidden; max-height: 0; opacity: 0; transform: translateY(-4px);
      transition: max-height .32s ease, opacity .22s ease, transform .22s ease; background: linear-gradient(180deg,#fff, #fbfdff); border-top:1px dashed #e7edf6; }
    .faq-a-fade.show{ max-height: 600px; opacity: 1; transform: translateY(0); }
    .faq-a{ padding:14px 16px 16px; color:#334155; font-size:14px; line-height:1.6; }

    /* Small tweak so hero doesn’t overgrow on tiny phones */
    @media (max-width: 480px){
      .hero { min-height: 46vh; }
    }

  `;

  return (
    <>
      <style>{styles}</style>
      <Navbar />

      {/* HERO */}
      <section className="hero">
        <div className="hero-overlay">
          <h1>
            Easiest Way <br /> To Manage your Hostel
          </h1>
          <p className="hero-sub">
            Book <strong><i>DAY-WISE STAYS</i></strong> in verified PGs/Hostels. Pay only for the days you stay.
          </p>
          <div className="demo-btn-wrap">
            <Link
              className="mt-3"
              to="/contact"
              style={{
                display: "inline-block",
                marginTop: 24,
                background: "linear-gradient(135deg, #0b1f46, #1f3b77)",
                color: "#fff",
                padding: "12px 26px",
                borderRadius: 999,
                fontWeight: 600,
                textDecoration: "none",
                fontSize: 16,
                boxShadow: "0 8px 20px rgba(17, 16, 16, 0.25)",
              }}
            >
              Book a Demo
            </Link>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="section">
        <div className="container-narrow grid-2">
          <div>
            <h2>DCM's Hostel Management App</h2>
            <p>
              A Hostel Management App is a digital platform to manage hostel operations like room allotment,
              tenant records, payments, notices, and complaints — all in one place. It replaces manual registers
              and scattered files with an easy-to-use system.
            </p>
            <ul className="bullets">
              <li>Smart dashboard to see overall information</li>
              <li>Room allotment and tenant records</li>
              <li>Online payments and auto receipts</li>
              <li>Complaints and maintenance management</li>
              <li>Broadcasting important notices</li>
              <li>Tenant registration with ID proof storage</li>
            </ul>
          </div>
          <div className="text-center">
            <img
              src="assets/images/hostelapp/hostel3.jpg"
              alt="Hostel Management Illustration"
              className="side-img"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* WHY CHOOSE */}
      <h2 className="section-heading text-center mt-2">Why choose us?</h2>
      <div className="cards-grid">
        {testimonials.map((t, i) => (
          <div className="feature-card" key={i}>
            <div className="feature-card__icon">
              <span className="fi-icon">{t.icon}</span>
            </div>
            <h3 className="feature-card__title">{t.title}</h3>
            <p className="feature-card__desc">{t.desc}</p>
            <div className="feature-card__spacer" />
            <Link className="feature-card__cta" to="/services">
              Learn More
            </Link>
          </div>
        ))}
      </div>
        {/* DAY-WISE FEATURE */}
              <section className="daywise">
                <div className="daywise-wrap">
                  <div className="daywise-img-wrap">
                    <img
                      className="daywise-img"
                      src="assets/images/hostelapp/hostel4.jpg"
                      alt="Day-wise booking illustration"
                      
                      loading="lazy"
                    />
                  </div>
                  <div className="daywise-content">
                    <h2>Stay by the Day — Simple, Flexible, Affordable</h2>
                    <div className="daywise-high">
                      <span className="chip">Only pay for stayed days</span>
                      <span className="chip">Perfect for 1–30 day plans</span>
                      <span className="chip">Instant confirmation</span>
                    </div>
                    <ul className="daywise-points">
                      <li>
                        <span className="checkdot" />
                        Pick your check-in/check-out and get live availability
                        instantly.
                      </li>
                      <li>
                        <span className="checkdot" />
                        No monthly lock-in. Extend anytime if your plan changes.
                      </li>
                      <li>
                        <span className="checkdot" />
                        Digital receipts, verified listings, and 24/7 support.
                      </li>
                    </ul>
                    <div className="daywise-cta">
                      <Link
                      className="mt-3"
                      to="/rooms"
                      style={{
                        display: "inline-block",
                        marginTop: 24,
                        background: "linear-gradient(135deg, #0b1f46, #1f3b77)",
                        color: "#fff",
                        padding: "12px 26px",
                        borderRadius: 999,
                        fontWeight: 600,
                        textDecoration: "none",
                        fontSize: 16,
                        boxShadow: "0 8px 20px rgba(11, 11, 11, 0.25)",
                      }}
                    >
                      Explore day-wise stays
                    </Link>
                    </div>
                  </div>
                </div>
              </section>

            {/* BENEFITS FOR ADMIN / PG OWNERS */}
      <section className="section alt">
        <h3 className="section-heading">Benefits for Hostel Owners</h3>
        <div className="container-narrow grid-2 mt-3">
          {/* LEFT: Intro */}
          <div className="section_img">
            <img src="assets/images/hostelapp/hostel2.jpg" alt="" style={{ width: "100%", height: "500px" }}/>
          </div>
          {/* RIGHT: List of benefits */}
          <div>
            <div className="hostel-feature">
              <div className="icon-circle"><FaBed /></div>
              <div>
                <h5>Live Room & Bed Tracking</h5>
                <p>See vacancies instantly without flipping through registers.</p>
              </div>
            </div>

            <div className="hostel-feature">
              <div className="icon-circle"><FaCalendarAlt /></div>
              <div>
                <h5>Smart Rent Collection</h5>
                <p>Collect payments online, send receipts automatically.</p>
              </div>
            </div>

            <div className="hostel-feature">
              <div className="icon-circle"><FaHeadset /></div>
              <div>
                <h5>Complaint Management</h5>
                <p>Tenants raise issues, staff resolve them transparently.</p>
              </div>
            </div>

            <div className="hostel-feature">
              <div className="icon-circle">📊</div>
              <div>
                <h5>Reports & Insights</h5>
                <p>Track revenue, occupancy, and payment history with ease.</p>
              </div>
            </div>

            <div className="hostel-feature">
              <div className="icon-circle">🧾</div>
              <div>
                <h5>Digital Records</h5>
                <p>Store tenant ID proofs and KYC securely online.</p>
              </div>
            </div>

            <div className="hostel-feature">
              <div className="icon-circle">🔒</div>
              <div>
                <h5>Security & Transparency</h5>
                <p>Every payment and record is logged with full owner control.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

            {/* Extra Highlight */}
      <div
        style={{
          marginTop: "40px",
          padding: "20px",
          textAlign: "center",
          background: "linear-gradient(135deg, #0b1f46, #1f3b77)",
          color: "white",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
        }}
        className="container"
      >
        <h2 style={{ marginBottom: "10px", fontSize: "clamp(18px,3vw,24px)" }}>
          ✨ Special Facility ✨
        </h2>
        <p style={{ fontSize: "clamp(14px,2.8vw,18px)", fontWeight: 600 }}>
          We also provide{" "}
          <span style={{ color: "#fff700" }}>Day-Wise Room Booking</span> feature for
          tenants who need short-term stays!
        </p>
      </div>

      {/* PRODUCTS */}
            <section className="product-section">
              <div className="container">
                <h2
                  className="text-center fw-bold mb-4"
                  style={{ fontSize: "clamp(20px,3.2vw,28px)" }}
                >
                  Features for Smarter Hostel Management
                </h2>
      
                {productBlocks.map((b, idx) => (
                  <div
                    key={idx}
                    className={`row align-items-center mt-5 mb-5 ${
                      idx % 2 === 1 ? "flex-md-row-reverse" : ""
                    }`  }
                  >
                    <div className="col-md-6 text-center mb-md-0 ">
                      <div className="phone-mockup-wrap">
                        <img
                          src={b.img}
                          alt={b.title}
                          className="img-fluid phone-mockup"
                          width="360"
                          height="720"
                          loading="lazy"
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <h3
                        className="fw-bold"
                        style={{ fontSize: "clamp(18px,2.8vw,24px)" }}
                      >
                        {b.title}
                      </h3>
                      <p className="mt-2">{b.desc}</p>
                      <ul className="list-unstyled mt-3 product-bullets">
                        {b.bullets.map((li, i) => (
                          <li key={i}>✅ {li}</li>
                        ))}
                      </ul>
                      <Link
                        to={b.cta.to}
                        className="mt-3"
                        style={{
                          display: "inline-block",
                          marginTop: 24,
                          background: "linear-gradient(135deg, #0b1f46, #1f3b77)",
                          color: "#fff",
                          padding: "12px 26px",
                          borderRadius: 999,
                          fontWeight: 600,
                          textDecoration: "none",
                          fontSize: 16,
                          boxShadow: "0 8px 20px rgba(13, 13, 13, 0.25)",
                        }}
                      >
                        {b.cta.label}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>

        <HowItWorks />

        <section
        className={`phone-feature-showcase ${reveal ? "reveal-on" : ""}`}
        ref={phoneSectionRef}
      >
        <div className="circle-bg" />
        <div className="circle-bg" />
        <div className="circle-bg" />

        <div className="container position-relative">
          <h3 className="phone-feature-heading">Single Application for all</h3>

          <div className="phone-center">
            <img
              src="assets/images/hostelapp/student.png"
              alt="Student Dashboard"
              className="phone-mockup-main"
              loading="lazy"
            />
          </div>

          {phoneFeatures.map((f, idx) => {
            const positions = [
              "left top",
              "right top",
              "left bottom",
              "right bottom",
            ];
            return (
              <div
                key={idx}
                className={`feature-bubble ${positions[idx]}`}
                style={{ transitionDelay: reveal ? `${0.15 * idx}s` : "0s" }}
              >
                <div className="bubble-icon">{f.icon}</div>
                <div>
                  <h5>{f.title}</h5>
                  <p>{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reviews with auto horizontal scroll */}
      <section style={{ padding: "4rem 0" }} className="container">
        <h2
          style={{
            textAlign: "center",
            marginBottom: "2rem",
            color: "#002244",
            fontSize: "clamp(20px,3vw,28px)",
          }}
        >
          What Our Users Say
        </h2>
        <div
          ref={scrollRef}
          style={{
            display: "flex",
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            scrollBehavior: "smooth",
            gap: "1rem",
            padding: "0 1rem",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
          className="hide-scrollbar"
          aria-label="User Reviews"
        >
          {reviews.map(({ name, role, review }, idx) => (
            <div
              key={idx}
              style={{
                flex: "0 0 320px",
                scrollSnapAlign: "start",
                background: "#fff",
                borderRadius: "10px",
                padding: "1.5rem",
                boxShadow:
                  idx === currentIndex
                    ? "0 8px 30px rgba(0,0,0,0.2)"
                    : "0 2px 10px rgba(0,0,0,0.1)",
                transition: "box-shadow 0.3s ease",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minHeight: "180px",
                boxSizing: "border-box",
              }}
            >
              <p
                style={{
                  fontStyle: "italic",
                  marginBottom: "1.5rem",
                  color: "#444",
                  fontSize: "1.05rem",
                }}
              >
                "{review}"
              </p>
              <div>
                <strong style={{ color: "#002244", fontSize: "1.05rem" }}>
                  {name}
                </strong>
                <br />
                <small style={{ color: "#666" }}>{role}</small>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <button className="btn rounded-pill p-2" style={{background: "linear-gradient(135deg, #0b1f46, #1f3b77)", color: "#fff", }} onClick={() => navigate("/")}>View all Comments</button>
        </div>
      </section>
      {/* <ReviewCarousel/> */}
      
      <SubscriptionQueue/>

      <HostelFAQ/>

      {/* Spacer so the sticky button doesn't cover content above the footer */}
      <div className="sticky-cta-spacer" />

      {/* Sentinel: when visible, we hide the sticky CTA */}
      <div ref={footerSentinelRef} />

      <Footer />

      {/* STICKY DOWNLOAD NOW BUTTON */}
      <Link
        to="/download"                /* replace with your APK / store link */
        className={`sticky-cta ${hideCta ? "hidden" : ""}`}
        aria-label="Download the app"
      >
        <span className="sticky-cta__icon"><FaDownload /></span>
        <span>Download Now</span>
      </Link>
    </>
  );
}

export default Home2;





function HowItWorks() {
  const steps = [
    {
      num: 1,
      title: "Complete the registration",
      desc: "Create an account and Enter your hostel details and start accepting tenants.",
    },
    {
      num: 2,
      title: "Manage Bookings",
      desc: "Accept day-wise stays, confirm instantly, and track check-ins/check-outs.",
    },
    {
      num: 3,
      title: "Run & Grow",
      desc: "Collect payments, manage complaints, and access occupancy reports.",
    },
  ];

  return (
    <section className="how-section" aria-labelledby="how-title">
      <div className="how-inner">
        <h2 id="how-title" className="how-title">How does it work?</h2>
        <p className="how-sub">Hostel management made simple — from listing to rent collection.</p>

        <div className="how-canvas">
          {/* dotted path SVG */}
          <svg className="how-path" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M 80 110 C 320 10, 520 190, 760 110 C 940 50, 1100 170, 1180 110"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="6"
              strokeDasharray="10 12"
              strokeLinecap="round"
            />
          </svg>

          {/* steps grid */}
          <div className="how-steps">
            {steps.map((s, i) => (
              <div className={`how-step how-step-${i+1}`} key={s.num}>
                <div className="how-circle">{s.num}</div>
                <h3 className="how-step-title">{s.title}</h3>
                <p className="how-step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}



function SubscriptionQueue() {
    const [head, setHead] = useState(0);
    const [billing, setBilling] = useState("monthly");
    const [entered, setEntered] = useState(false);

    const plans = useMemo(
      () => [
        {
          id: 1,
          name: "Starter Plan",
          monthly: 999,
          yearly: (999 * 12)-(999 * 12 * 0.2), 
          features: ["Upto 50 Beds", "Basic Features", "Mobile app Access"," Email support", "Standard reports"],
        },
        {
          id: 2,
          name: "Professional Plan",
          monthly: 2499,
          yearly: (2499 * 12)-(2499 * 12 * 0.2),
          features: [
            " Up to 200 beds",
            "All basic features",
            "Advanced analytics",
            "Priority support",
            " Custom branding",
            "Multiple locations"
          ],
          popular: true,
        },
        {
          id: 3,
          name: "Enterprise Plan",
          monthly: "Custom Pricing",
          yearly: "Custom Pricing",
          features: [
            "Unlimited Beds",
            "All Features included",
            "Dedicated account manager",
            " Custom integrations",
            "White-label options",
            "API access"
          ],
        },
      ],
      []
    );

    useEffect(() => {
      const id = setInterval(() => setHead((h) => (h + 1) % plans.length), 4000);
      return () => clearInterval(id);
    }, [plans.length]);

    useEffect(() => {
      const timer = setTimeout(() => setEntered(true), 200);
      return () => clearTimeout(timer);
    }, []);

    const CARD_W = 360;
    const CARD_H = 460;
    const SHIFT = 240;

    const getStyle = (idx) => {
      const n = plans.length;
      const offset = (idx - head + n) % n;

      const base = {
        position: "absolute",
        top: 0,
        left: "50%",
        width: `min(${CARD_W}px, 92vw)`,
        height: `${CARD_H}px`,
        transformOrigin: "50% 50%",
        transition: "transform 480ms ease, opacity 480ms ease, filter 480ms ease, box-shadow 480ms ease",
        willChange: "transform, opacity, filter, box-shadow",
        pointerEvents: "auto",
        opacity: entered ? 1 : 0,
        transform: entered ? "" : "translateX(-50%) translateY(40px) scale(0.9)",
      };

      if (!entered) return base;

      if (offset === 0) {
        return { ...base, transform: "translateX(-50%) translateY(0) scale(1.02)", zIndex: 3, opacity: 1 };
      }
      if (offset === 1) {
        return { ...base, transform: `translateX(calc(-50% + ${SHIFT}px)) translateY(12px) scale(0.96)`, zIndex: 2, opacity: 0.96 };
      }
      return { ...base, transform: `translateX(calc(-50% - ${SHIFT}px)) translateY(18px) scale(0.94)`, zIndex: 1, opacity: 0.9 };
    };

    const priceLabel = (p) => (billing === "monthly" ? `₹${p.monthly}/mo` : `₹${p.yearly}/yr`);

    return (
      <section className="subq-wrap">
        <style>{`
          .subq-wrap {
            border-radius: 20px;
            padding: 56px 16px 64px;
            position: relative;
            overflow: hidden;
            background:
              radial-gradient(1200px 500px at 20% -20%, #fff 0%, transparent 60%),
              radial-gradient(900px 400px at 90% -10%, #fff 0%, transparent 55%),
              #fff;
            border: 1px solid #e5ecf7;
          }
          .subq-title { text-align: center; margin-bottom: 8px; position: relative; z-index: 5; }
          .subq-title h2 { margin: 0 0 10px; font-size: clamp(26px, 3.2vw, 36px); color: #0f172a; }
          .subq-title p { margin: 0 auto; color: #617188; max-width: 680px; font-size: 15px; }
          .billing-toggle { margin: 18px auto 0; display: inline-flex; gap: 6px; background: rgba(255,255,255,.9);
            border: 1px solid #e2e8f0; border-radius: 999px; padding: 5px; box-shadow: 0 10px 24px rgba(2,6,23,.06); }
          .bt-btn { border: none; background: transparent; padding: 9px 16px; border-radius: 999px; font-size: 13px; color: #475569; cursor: pointer; transition: background .25s ease, color .25s ease; }
          .bt-btn.active { background: linear-gradient(180deg,#3b82f6,#2563eb); color:#fff; }

          .subq-stage { position: relative; height: ${CARD_H + 12}px; max-width: 1100px; margin: 24px auto 0; }
          .plan { background: #fff; border: 1px solid #e6e9f1; border-radius: 18px; box-shadow: 0 20px 45px rgba(15,23,42,.08); display: flex; flex-direction: column; padding: 20px; }
          .plan.at-front{ box-shadow: 0 30px 70px rgba(37,99,235,.15); }
          .plan.popular .ribbon{ position:absolute; top:-13px; left:18px; background: linear-gradient(90deg,#3b82f6,#8b5cf6);
            color:#fff; font-size:11px;  padding:6px 10px; border-radius:999px; }
          .p-name {  font-size: 19px; color: #0f172a; }
          .p-sub  { color: #6b7280; font-size: 13px; margin-top: 2px; }
          .p-price { margin: 14px 0 8px; font-size: 30px; background: linear-gradient(90deg,#0ea5e9,#2563eb 60%, #7c3aed);
            -webkit-background-clip: text; color: transparent; }
          .p-feats { list-style: none; padding: 0; margin: 10px 0 16px; display: grid; gap: 10px; color: #1f2937; font-size: 14px; flex: 1 1 auto; }
          .p-feats li { display:flex; gap:10px; align-items:center; }
          .tick { width: 18px; height: 18px; display:grid; place-items:center; border-radius:6px; background: #eaf6ef; color:#16a34a; font-size:12px; }
          .p-cta { margin-top: auto; display: inline-block; width: 100%; padding: 12px; border-radius: 12px; background: linear-gradient(135deg,#173777, #1441a4) ;
            color: #fff; border: none; font-weight: Bold; cursor: pointer; }

          /* Better stacking on tiny screens */
          @media (max-width: 520px){
            .subq-stage { height: ${CARD_H * 1.15}px; }
          }
        `}</style>

        <div className="subq-title">
          <h2>Our Plans</h2>
          <p>Choose the plan that's right for you</p>
          <div className="billing-toggle" role="tablist" aria-label="Billing frequency">
            <button
              className={`bt-btn ${billing === "monthly" ? "active" : ""}`}
              onClick={() => setBilling("monthly")}
              role="tab"
              aria-selected={billing === "monthly"}
            >
              Monthly
            </button>
            <button
              className={`bt-btn ${billing === "yearly" ? "active" : ""}`}
              onClick={() => setBilling("yearly")}
              role="tab"
              aria-selected={billing === "yearly"}
            >
              Yearly
            </button>
          </div>
        </div>

        <div className="subq-stage" aria-live="polite">
          {plans.map((p, i) => {
            const style = getStyle(i);
            const atFront = i === head;
            return (
              <article
                key={p.id}
                className={`plan ${atFront ? "at-front" : ""} ${p.popular ? "popular" : ""}`}
                style={style}
                onClick={() => setHead(i)}
                role="button"
                aria-label={`${p.name}, ${priceLabel(p)}`}
              >
                {p.popular && <div className="ribbon">Most Popular</div>}
                <div className="p-name">{p.name}</div>
                {p.popular && <div className="p-sub">Best for teams</div>}
                <div className="p-price">{priceLabel(p)}</div>
                <ul className="p-feats">
                  {p.features.map((f) => (
                    <li key={f}><span className="tick">✓</span>{f}</li>
                  ))}
                </ul>
                <button className="p-cta">
                  <Link to="/contact" style={{ color: "#fff", textDecoration: "none" }}>Get in Touch</Link>
                </button>
              </article>
            );
          })}
        </div>
      </section>
    );
  }



  function HostelFAQ() {
      const [openId, setOpenId] = useState(null);
  
      const faqs = useMemo(
        () => [
          {
            id: "dashboard-overview",
            q: "What can I see on the Admin Dashboard?",
            a: "Key metrics at a glance: total tenants, available rooms, pending/paid amounts, today's check-ins/outs, recent complaints, notification status, and quick actions (add staff, post notices).",
          },
          {
            id: "payments-total-due",
            q: "How do I see how much a tenant has paid in total and pending?",
            a: "Open Tenant → Payments → Ledger. It shows billed, paid, discounts, refunds, and the live due amount. You can filter by month or full academic year.",
          },
          {
            id: "notifications-send",
            q: "How do I send notices to tenants?",
            a: "Go to Notifications → Compose. Select recipients (all tenants, block/room, or specific users), write the message, attach an optional image, and send. It appears in the app and via push if enabled.",
          },
          {
            id: "complaints-view",
            q: "Where do I see complaints raised by tenants?",
            a: "Open Complaints → All. Filter by status (Open, In-Progress, Resolved), category (Plumbing, Power, Cleanliness, etc.), and assign to staff with due dates.",
          },
          {
            id: "tenant-app-capabilities",
            q: "What can tenants do in the mobile app?",
            a: "Tenants can make payments, view dues & receipts, check the food menu, receive notices, raise complaints with photos, download documents, and update basic profile details.",
          },
          {
            id: "general-data-backup",
            q: "Is data backed up and secure?",
            a: "Yes. Data is encrypted in transit and backed up daily. Use Settings → Export if you want your own backup copies in CSV/PDF.",
          },
        ],
        []
      );
  
      useEffect(() => {
        const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
        if (hash && hash.startsWith("faq-")) {
          const id = hash.slice(4);
          const exists = faqs.find((f) => f.id === id);
          if (exists) {
            setTimeout(() => setOpenId(id), 50);
            const el = document.getElementById(`faq-${id}`);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }
      }, [faqs]);
  
      const Item = ({ item }) => {
        const isOpen = openId === item.id;
        const toggle = () => setOpenId(isOpen ? null : item.id);
        return (
          <div className={`faq-item ${isOpen ? "open" : ""}`} id={`faq-${item.id}`}>
            <button className="faq-q" onClick={toggle} aria-expanded={isOpen}>
              <span className="q-text">{item.q}</span>
              <span className="chev" aria-hidden>▾</span>
            </button>
            <div className={`faq-a-fade ${isOpen ? "show" : ""}`}>
              <div className="faq-a">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      };
  
      return (
        <section className="faq-wrap" aria-labelledby="faq-title">
          <div className="faq-header">
            <h2 id="faq-title" className="faq-title">FAQs — Hostel Management</h2>
            <p className="faq-sub">Quick answers to the most important things admins and tenants do.</p>
          </div>
          <div className="faq-list">
            {faqs.map((item) => <Item key={item.id} item={item} />)}
          </div>
        </section>
      );
    }