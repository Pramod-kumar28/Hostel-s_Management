// src/pages/Services.jsx
import React from "react";
import {
  FaHome,
  FaBolt,
  FaUtensils,
  FaRunning,
  FaUserCheck,
  FaTools,
  FaBoxes,
  FaBullhorn,
  FaChartLine,
  FaUserShield,
  FaUser,
  FaCalendarCheck,
  FaInfinity,
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const servicesData = [
  {
    title: "Day-wise Stay Booking",
    description:
      "“Pay only for the days you stay — flexible, zero lock-in, with instant confirmations and digital receipts for a hassle-free experience.",
    icon: "https://cdn-icons-png.flaticon.com/512/709/709496.png",
    type: "img",
  },
  {
    title: "Tenant Onboarding",
    description:
      "Simplify and speed up student onboarding with paperless documentation, automated data entry, and instant communication for a smooth hostel experience.",
    icon: <FaUser />,
    type: "icon",
  },
  {
    title: "Billing & Fee Management",
    description:
      "Generate invoices automatically, track student fee payments, and send reminders for pending dues with secure online payment options.",
    icon: <FaBolt />,
    type: "icon",
  },
  {
    title: "Reservation & Booking",
    description:
      "Handle all hostel room bookings in one place with instant confirmations. Manage upcoming reservations and cancellations without paperwork.",
    icon: <MdDashboard />,
    type: "icon",
  },
  {
    title: "Tenant Check-In/Check-Out",
    description:
      "Simplify arrivals and departures with automated check-in/out. Maintain accurate attendance and movement logs effortlessly.",
    icon: <FaRunning />,
    type: "icon",
  },
  
  {
    title: "Maintenance Requests",
    description:
      "Allow students to submit repair or maintenance issues digitally. Track request status in real-time and assign staff for faster resolution.",
    icon: <FaTools />,
    type: "icon",
  },
  {
    title: "Mess & Dining Management",
    description:
      "Digitally manage mess menus, student meal preferences, and dining schedules. Reduce food waste and improve dining experiences for residents.",
    icon: <FaUtensils />,
    type: "icon",
  },
  {
    title: "Notices & Communication",
    description:
      "Send announcements, alerts, or important notices directly to students via app notifications, SMS, or email for instant communication.",
    icon: <FaBullhorn />,
    type: "icon",
  },
  {
    title: "Reports & Analytics",
    description:
      "Generate detailed reports on occupancy rates, revenue streams, student attendance, and overall hostel performance with visual insights.",
    icon: <FaChartLine />,
    type: "icon",
  },
  {
    title: "Leave Manager",
    description:
      "Simplify student leave management with easy requests, quick approvals, and real-time tracking for smooth hostel operations.",
    icon: <FaCalendarCheck />,
    type: "icon",
  },
  {
      title: "24/7 Support",
      description: "Help for bookings, payments, and emergencies.Quick FAQs for common issues.Priority escalation for safety matters.",
      
      icon: <FaInfinity/>,
      type: "icon",
  },
];


const Services = () => {
  return (
    <>
      <style>{`
        .services-container {
          max-width: 1200px;
          margin: 40px auto;
          padding: 0 20px;
        }
        .services-heading {
          text-align: center;
          margin-bottom: 20px;
        }
        .services-description {
          text-align: center;
          margin-bottom: 40px;
          color: #444;
          font-size: 18px;
          line-height: 1.6;
        }
        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 24px;
        }
        .service-card {
          position: relative;
          background: #fff;
          border-radius: 16px;
          padding: 28px 22px;
          text-align: center;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.06);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border: 2px solid transparent;
          background-clip: padding-box, border-box;
          background-origin: border-box;
          background-image: linear-gradient(#fff, #fff),
            linear-gradient(135deg, #ff5f6d, #a78bfa, #60a5fa);
        }
        .service-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 14px 35px rgba(0, 0, 0, 0.12);
        }
        .service-icon {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          margin: 0 auto 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          color: #333;
          border: 2px solid transparent;
          background-image: linear-gradient(#fff, #fff),
            linear-gradient(135deg, #ff5f6d, #a78bfa, #60a5fa);
          background-origin: border-box;
          background-clip: padding-box, border-box;
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.08);
        }
        .service-icon img {
          width: 36px;
          height: 36px;
          object-fit: contain;
        }
        .service-title {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 12px;
          color: #0f172a;
        }
        .service-description {
          font-size: 0.95rem;
          color: #374151;
          line-height: 1.6;
        }
      `}</style>

      <Navbar />

      {/* Banner Section */}
      <section
  style={{
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    color: "#fff",
    backgroundImage:
      "linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url('assets/images/hostelapp/services1.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "60vh",
    padding: "40px 20px",
  }}
>
  <div style={{ zIndex: 2, maxWidth: "800px" }}>
    <h1
      className="fw-bold"
      style={{
        fontSize: "clamp(28px, 4vw, 48px)",
        marginBottom: "12px",
        letterSpacing: "1px",
        textTransform: "uppercase",
        position: "relative",
        display: "inline-block",
      }}
    >
      Our Services
      <span
        style={{
          display: "block",
          width: "60px",
          height: "3px",
          margin: "12px auto 0",
          background: "linear-gradient(90deg,#ff5f6d,#ffc371,#22c55e)",
          borderRadius: "2px",
        }}
      />
    </h1>
    <p
      style={{
        fontSize: "clamp(14px, 2vw, 18px)",
        marginBottom: "24px",
        color: "rgba(255,255,255,0.85)",
        lineHeight: "1.6",
      }}
    >
      We provide hostels and PGs to go digital, make tenant life seamless and
      management effortless.
    </p>
    <Link
      to="/contact"
      style={{
        display: "inline-block",
        padding: "12px 28px",
        borderRadius: "30px",
        fontWeight: "600",
        fontSize: "16px",
        color: "#fff",
        textDecoration: "none",
        background: "linear-gradient(135deg, #0b1f46, #1f3b77)",
        boxShadow: "0 8px 20px rgba(12, 12, 12, 0.4)",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 12px 28px rgba(230,74,100,0.55)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 8px 20px rgba(230,74,100,0.4)";
      }}
    >
      Book a Demo
    </Link>
  </div>
</section>


      {/* Main Content */}
      <div className="services-container">
        <h1 className="services-heading">Hostel Management Services</h1>
        <p className="services-description">
          <strong>Our DCM's Hostel Management App</strong> is an all-in-one digital solution that makes hostel operations simple and efficient. 
          It covers everything from day-wise bookings, room allocation, and billing to dining, maintenance, and check-in/out.
           Administrators can manage all activities through a centralized dashboard with real-time insights,
            while residents enjoy quick bookings, digital receipts, and instant updates.
             Designed with a user-friendly interface, the app ensures transparency, convenience, and a hassle-free hostel experience for everyone.

        </p>

        <h2
          className="feature-title"
          style={{ color: "#0099ff", textAlign: "center", marginBottom: "10px" }}
        >
          Services
        </h2>
        <div
          className="underline"
          style={{
            width: "80px",
            height: "4px",
            backgroundColor: "#0099ff",
            margin: "0 auto 40px auto",
            borderRadius: "2px",
          }}
        ></div>

        {/* Services Grid */}
        <div className="services-grid">
          {servicesData.map((service, index) => (
            <div className="service-card" key={index}>
              <div className="service-icon">
                {service.type === "img" ? (
                  <img src={service.icon} alt={service.title} />
                ) : (
                  service.icon
                )}
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-description">{service.description}</p>
            </div>
          ))}
        </div>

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
        }} className="container"
      >
        <h2 style={{ marginBottom: "10px" }}>✨ Special Facility ✨</h2>
        <p style={{ fontSize: "18px", fontWeight: "bold" }}>
          We also provide <span style={{ color: "#fff700" }}>Day-Wise Room Booking</span> for  short-term stays!
        </p>
      </div>
      </div>

      <Footer />
    </>
  );
};

export default Services;