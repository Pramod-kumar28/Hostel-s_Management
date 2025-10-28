// ContactPage.jsx
import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Link } from "react-router-dom";


export default function ContactPage() {
  return (
    <>
      <ContactUsBanner />
      <ContactFormSection />
      <Footer /> {/* Footer only once */}
    </>
  );
}

// 🔹 Banner Section
function ContactUsBanner() {
  return (
    <>
      <Navbar />
      <section className="contact-section">
        <div
          className="contact-header text-center text-white d-flex align-items-center justify-content-center"
          style={{
            backgroundImage:
              "linear-gradient(rgba(5,10,15,0.6), rgba(5,10,15,0.6)), url('https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            minHeight: "55vh",
          }}
        >
         <div>
  <h1 className="fw-bold">Contact Us</h1>
  <p className="m-0 breadcrumb-links">
    <Link to="/">Home</Link> / <Link to="/about">About</Link>
  </p>
</div>

        </div>
      </section>
    </>
  );
}

// 🔹 Contact Form Section
function ContactFormSection() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
    honey: "",
  });

  const [status, setStatus] = useState({ sending: false, ok: null, msg: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  function validate() {
    if (!form.firstName.trim() || !form.lastName.trim())
      return "Please enter your full name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email))
      return "Please enter a valid email.";
    if (!form.message.trim()) return "Message cannot be empty.";
    if (form.honey) return "Spam detected.";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) return setStatus({ sending: false, ok: false, msg: err });

    setStatus({ sending: true, ok: null, msg: "Sending..." });
    try {
      await new Promise((r) => setTimeout(r, 700));
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        message: "",
        honey: "",
      });
      setStatus({ sending: false, ok: true, msg: "Message sent successfully!" });
    } catch {
      setStatus({
        sending: false,
        ok: false,
        msg: "Failed to send. Try later.",
      });
    }
  }

  // Styles
  const leftStyle = {
    backgroundImage:
      "linear-gradient(rgba(5,10,15,0.78), rgba(5,10,15,0.78)), url('https://www.shutterstock.com/image-photo/woman-dials-phone-number-hotel-rooms-2266265661')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    color: "#fff",
    borderTopLeftRadius: "10px",
    borderBottomLeftRadius: "10px",
  };

  const accent = { color: "#00c77a" };
  const fieldStyle = {
    border: "1px solid #e6e6e6",
    borderRadius: 0,
    boxShadow: "none",
  };
  const labelForm = {
    display: "block",
    fontSize: ".75rem",
    textTransform: "uppercase",
    color: "#777",
    marginBottom: ".4rem",
    fontWeight: 600,
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center py-5"
      style={{ backgroundColor: "#f8f9fa" }}
    >
      <div
        className="row shadow-lg mb-5" // ✅ Added bottom margin here
        style={{
          maxWidth: "900px",
          width: "100%",
          borderRadius: "10px",

        }}
      >
        {/* Left panel */}
        <div
          className="col-12 col-md-5 d-flex align-items-center p-3"
          style={leftStyle}
        >
          <div style={{ maxWidth: 300 }}>
            <div className="mb-3 d-flex">
              <i className="fas fa-map-marker-alt me-2"></i>
              <div>
                <h6 className="fw-bold mb-1">Address</h6>
                <p className="mb-0 small">
                  Office #407 & 409, 4th Floor, Jain Sadguru Image's Capital Park, Madhapur, Hyderabad.
                </p>
              </div>
            </div>

            <div className="mb-3 d-flex">
              <i className="fas fa-phone-alt me-2"></i>
              <div>
                <h6 className="fw-bold mb-1">Let's Talk</h6>
                <p className="mb-0" style={accent}>
                  +91 98765 43210
                </p>
              </div>
            </div>

            <div className="mb-3 d-flex">
              <i className="fas fa-envelope me-2"></i>
              <div>
                <h6 className="fw-bold mb-1">General Support</h6>
                <p className="mb-0">
                  <Link
                    to="mailto:support@hostelapp.com"
                    style={{ ...accent, textDecoration: "none" }}
                  >
                    support@hostelapp.com
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="col-12 col-md-7 bg-white p-4 d-flex align-items-center">
          <div className="w-100">
            <h3 className="mb-3 fw-bold text-center">Send Us A Message</h3>
            <form onSubmit={handleSubmit} noValidate>
              <input
                type="text"
                name="honey"
                value={form.honey}
                onChange={handleChange}
                style={{ display: "none" }}
              />

              <div className="row">
                <div className="col-md-6 mb-2">
                  <label style={labelForm}>First name *</label>
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First name"
                    value={form.firstName}
                    onChange={handleChange}
                    className="form-control"
                    style={{ ...fieldStyle, height: "36px" }}
                    required
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <label style={labelForm}>Last name *</label>
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last name"
                    value={form.lastName}
                    onChange={handleChange}
                    className="form-control"
                    style={{ ...fieldStyle, height: "36px" }}
                    required
                  />
                </div>
              </div>

              <div className="mb-2">
                <label style={labelForm}>Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Eg. example@email.com"
                  value={form.email}
                  onChange={handleChange}
                  className="form-control"
                  style={{ ...fieldStyle, height: "36px" }}
                  required
                />
              </div>           

              <div className="mb-2">
                <label style={labelForm}>Phone</label>
                <input
                  type="text"
                  name="phone"
                  placeholder="Eg. +91 123 456 789"
                  value={form.phone}
                  onChange={handleChange}
                  className="form-control"
                  style={{ ...fieldStyle, height: "36px" }}
                />
              </div>

              <div className="mb-3">
                <label style={labelForm}>Message *</label>
                <textarea
                  name="message"
                  rows="4"
                  placeholder="Write us a message"
                  value={form.message}
                  onChange={handleChange}
                  className="form-control"
                  style={fieldStyle}
                  required
                />
              </div>

              <div className="text-center">
                <button
                  type="submit"
                  disabled={status.sending}
                  className="btn"
                  style={{
                    backgroundColor: "#00b66a",
                    color: "#fff",
                    padding: "10px 30px",
                    fontWeight: 700,
                    letterSpacing: ".05em",
                  }}
                >
                  {status.sending ? "Sending..." : "SEND MESSAGE"}
                </button>
              </div>

              {status.msg && (
                <div
                  className={`alert mt-2 ${status.ok ? "alert-success" : "alert-danger"
                    }`}
                  role="alert"
                >
                  {status.msg}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
