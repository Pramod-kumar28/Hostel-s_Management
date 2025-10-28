// src/pages/AboutApp.jsx
import React, { useRef, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  FaMobileAlt,
  FaUserFriends,
  FaShieldAlt,
  FaHome,
  FaUserAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";

// Reviews data
const reviews = [
  { name: "Alice Johnson", role: "Student", review: "This app made hostel management so easy. Booking rooms and checking notices is a breeze!" },
  { name: "Ravi Kumar", role: "Warden", review: "Managing allotments and complaints is much faster now. Highly recommend!" },
  { name: "Priya Singh", role: "Admin", review: "The dashboards help me keep track of everything efficiently. Great app!" },
  { name: "John Doe", role: "Student", review: "I love the real-time notifications and mess menu updates. Very helpful!" },
  { name: "Anita Sharma", role: "Warden", review: "The app’s security features give me peace of mind managing sensitive info." },
  { name: "Mark Wilson", role: "Admin", review: "Reports generation is quick and accurate. Saves so much time for me." },
];

const AboutApp = () => {
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const cardWidth = 320 + 16;
    const scrollToIndex = (i) =>
      el.scrollTo({ left: i * cardWidth, behavior: "smooth" });

    scrollToIndex(currentIndex);
    const t = setInterval(() => {
      setCurrentIndex((p) => {
        const n = (p + 1) % reviews.length;
        scrollToIndex(n);
        return n;
      });
    }, 3500);
    return () => clearInterval(t);
  }, [currentIndex]);

  return (
    <>
      {/* Load Poppins font */}
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap"
        rel="stylesheet"
      />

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
      "linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url('https://images.collegedunia.com/public/reviewPhotos/746027/IMG_6459.jpeg?mode=cover')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "55vh",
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
      OUR MISSION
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
      We enable hostels and PGs to go digital, making student life seamless
            and management effortless.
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
        background: "linear-gradient(90deg,#e64a64,#f78ca0)",
        boxShadow: "0 8px 20px rgba(230,74,100,0.4)",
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

      {/* About Section */}
      <section className="about-section" style={{ padding: "4rem 2rem", background: "#fff" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
          <div style={{ flex: "1", minWidth: "300px" }}>
            <h2 style={{ color: "#002244", marginBottom: "1rem" }}>About Our Hostel App</h2>
            <p>
              Our Hostel Management App is a smart solution for managing hostel operations seamlessly.
              Designed for students, wardens, and administrators, it brings everything under one digital roof.
            </p>
            <p>
              From room booking to complaints, attendance tracking to announcements — the app simplifies daily hostel
              tasks, saving time and improving transparency.
            </p>
            <p>
              Whether you're a student trying to book a bed, or a warden handling allotments and reports, our app is intuitive and reliable.
            </p>
          </div>

          <div style={{ flex: "1", minWidth: "300px" }}>
            <p>
              The app provides real-time updates, notifications, and secure access for all users. Students can check mess menus,
              lodge maintenance issues, and receive notices — all on their phones.
            </p>
            <p>
              Admins can manage admissions, fee records, and generate reports with just a few clicks. It’s built to scale and support hostels of all sizes.
            </p>
            <p>
              Our goal is to enhance hostel life with technology — making it smarter, safer, and simpler for everyone involved.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ background: "#f9f9f9", padding: "4rem 2rem" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {/* Left: Features */}
          <div style={{ flex: "1", minWidth: "300px", marginRight: "2rem" }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: "2rem" }}>
              <FaMobileAlt size={40} style={{ marginRight: "1rem" }} />
              <div>
                <h3>Mobile Convenience</h3>
                <p>Access everything — room bookings, notices, complaints — right from your phone.</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", marginBottom: "2rem" }}>
              <FaUserFriends size={40} style={{ marginRight: "1rem" }} />
              <div>
                <h3>Multi-User Support</h3>
                <p>Students, wardens, and admins each get personalized dashboards and controls.</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center" }}>
              <FaShieldAlt size={40} style={{ marginRight: "1rem" }} />
              <div>
                <h3>Secure & Transparent</h3>
                <p>Encrypted data, role-based access, and audit logs keep everything safe and trackable.</p>
              </div>
            </div>
          </div>

          {/* Right: Image */}
          <div style={{ flex: "1", minWidth: "400px", marginLeft: "2rem" }}>
            <img
              src="assets/images/hostelapp/hostel6.jpg"
              alt="Modern Hostel"
              style={{ width: "100%", height: "370px", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
            />
          </div>
        </div>
      </section>

      {/* ⭐ Three easy steps (mid-page, themed, Poppins font) */}
      {/* ⭐ Three easy steps (Responsive) */}
<section
  style={{
    background: "#fff",
    padding: "4rem 1.5rem",
    fontFamily: "'Poppins', sans-serif",
  }}
>
  <div
    className="steps-grid"
    style={{
      maxWidth: 1200,
      margin: "0 auto",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "2rem",
      alignItems: "center",
    }}
  >
    {/* Right: Steps (put first in DOM so it shows first on mobile) */}
    <div className="steps-content">
      <h2 style={{ fontSize: 36, fontWeight: 700, color: "#0b1f46", marginBottom: 20 }}>
        Get started in <br /> three easy steps
      </h2>

      <div style={{ display: "grid", gap: 20 }}>
        {[
          { n: "01", t: "Schedule a quick call", d: "Talk with our team to map your hostel needs." },
          { n: "02", t: "See a live demo", d: "Explore how bookings, fees, and notices work seamlessly." },
          { n: "03", t: "Onboard easily", d: "We’ll help you migrate data and train your staff." },
        ].map((s, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "64px 1fr",
              gap: 16,
              alignItems: "start",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                border: "2px solid #e5e9f2",
                color: "#1f3b77",
                fontWeight: 700,
                fontSize: 18,
                background: "#f9fbff",
              }}
            >
              {s.n}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 18, color: "#0b1f46" }}>{s.t}</div>
              <div style={{ marginTop: 4, color: "#555" }}>{s.d}</div>
            </div>
          </div>
        ))}
      </div>

      <Link
        to="/contact"
        style={{
          display: "inline-block",
          marginTop: 24,
          background: "#e64a64",
          color: "#fff",
          padding: "12px 26px",
          borderRadius: 999,
          fontWeight: 600,
          textDecoration: "none",
          fontSize: 16,
          boxShadow: "0 8px 20px rgba(230,74,100,.25)",
        }}
      >
        Book a Demo
      </Link>
    </div>

    {/* Left: Hostel related image (shows second on mobile) */}
    <div className="steps-image">
      <img
        src="assets/images/Steps.png"
        alt="Students in hostel"
        style={{
          width: "100%",
          borderRadius: "12px",
          boxShadow: "0 8px 30px rgba(0,0,0,.12)",
          objectFit: "cover",
        }}
      />
    </div>
  </div>

  {/* Mobile Responsive CSS */}
  <style>
    {`
      @media (max-width: 768px) {
        .steps-grid {
          grid-template-columns: 1fr !important;
        }
        .steps-content {
          order: 1;
          text-align: left;
        }
        .steps-image {
          order: 2;
        }
        .steps-grid img {
          max-width: 95%;
          margin: 20px auto 0;
        }
        .steps-content h2 {
          font-size: 20px !important;
        }
      }
    `}
  </style>
</section>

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
          We also provide <span style={{ color: "#fff700" }}>Day-Wise Room Booking</span> for students and guests who need short-term stays!
        </p>
      </div>

      {/* New Modern Features Section */}
      <section
        style={{
          background: "#fff",
          padding: "4rem 2rem",
          marginTop: "4rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            maxWidth: "1200px",
            margin: "0 auto",
            gap: "2rem",
          }}
        >
          {/* Left: Image */}
          <div style={{ flex: "1", minWidth: "300px" }}>
            <img
              src="assets/images/hostelapp/hostel8.png"
              alt="Hostel App"
              style={{
                width: "100%",
                height: "400px",
                objectFit: "cover",
                borderRadius: "10px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              }}
            />
          </div>






          {/* Right: Features */}
          <div style={{ flex: "1", minWidth: "300px" }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: "2.5rem" }}>
              <div style={{ background: "#f0f0f0", padding: "1rem", borderRadius: "50%", marginRight: "1rem" }}>
                <FaHome size={24} />
              </div>
              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>Smart Hostel Features</h3>
                <p style={{ color: "#666" }}>Room bookings, payments, and notices all in one place.</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", marginBottom: "2.5rem" }}>
              <div style={{ background: "#f0f0f0", padding: "1rem", borderRadius: "50%", marginRight: "1rem" }}>
                <FaUserAlt size={24} />
              </div>
              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>Role-Based Dashboards</h3>
                <p style={{ color: "#666" }}>Personalized experience for students, wardens, and admins.</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ background: "#f0f0f0", padding: "1rem", borderRadius: "50%", marginRight: "1rem" }}>
                <FaShieldAlt size={24} />
              </div>
              <div>
                <h3 style={{ marginBottom: "0.5rem" }}>Secure & Reliable</h3>
                <p style={{ color: "#666" }}>Data encryption, audit logs, and secure authentication.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section style={{ padding: "4rem 0", background: "#f9f9f9" }}>
        <h2 style={{ textAlign: "center", marginBottom: "2rem", color: "#002244", fontFamily: "'Poppins', sans-serif" }}>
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
                fontFamily: "'Poppins', sans-serif",
                boxShadow:
                  idx === currentIndex ? "0 8px 30px rgba(0,0,0,0.2)" : "0 2px 10px rgba(0,0,0,0.1)",
                transition: "box-shadow 0.3s ease",
              }}
            >
              <p style={{ fontStyle: "italic", marginBottom: "1.5rem", color: "#444", fontSize: "1.05rem" }}>
                "{review}"
              </p>
              <div>
                <strong style={{ color: "#002244", fontSize: "1.05rem" }}>{name}</strong>
                <br />
                <small style={{ color: "#666" }}>{role}</small>
              </div>
            </div>
          ))}
        </div>

        <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; }`}</style>

        {/* <div
          style={{
            marginTop: "40px",
            padding: "20px",
            textAlign: "center",
            background: "linear-gradient(135deg,#0099ffff)",
            color: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          }}
        >
          <h2 style={{ marginBottom: "10px" }}>✨ Special Facility ✨</h2>
          <p style={{ fontSize: "18px", fontWeight: "bold" }}>
            We also provide <span style={{ color: "#fff700" }}>Day-Wise Room Booking</span> for students and guests who need short-term stays!
          </p>
        </div> */}
      </section>

      <Footer />
    </>
  );
};

export default AboutApp;  