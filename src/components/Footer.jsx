import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

function Footer() {
  const [showTopBtn, setShowTopBtn] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setShowTopBtn(window.scrollY > 250);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    requestAnimationFrame(() => el?.classList.add("show"));
  }, []);

  return (
    <footer
      ref={rootRef}
      className="footer-adv text-white"
      style={{
        background:
          "linear-gradient(180deg,#0b1a33 0%,#071427 60%,#050f1f 100%)",
      }}
    >
      <style>{`
        /* Enter animation */
        @media (prefers-reduced-motion: no-preference) {
          .footer-adv .fade-in {opacity:0; transform:translateY(20px); transition:all .6s ease;}
          .footer-adv.show .fade-in {opacity:1; transform:translateY(0);}
        }

        .footer-adv a {transition: opacity .25s ease; color:#fff; text-decoration:none;}
        .footer-adv a:hover {opacity:.9;}

        /* ===== Social icons: PERFECT CENTER on all devices ===== */
        .footer-adv .social-icons {
          display:flex; flex-wrap:wrap;
          gap: clamp(8px, 1vw, 14px);
          padding-top:6px;
        }

        .footer-adv .social-icons a {
          position: relative;          /* anchor becomes positioning context */
          display:flex;                 /* keeps size stable */
          width: clamp(27px, 2.0vw + 30px, 37px);
          height: clamp(27px, 2.0vw + 30px, 37px);
          border-radius:50%;
          color:#fff;
          transition: transform .25s ease, box-shadow .25s ease, opacity .25s ease;
          will-change: transform;
        }

        /* Absolutely center the icon glyph; ignore font baseline quirks */
        .footer-adv .social-icons i {
          position:absolute; top:50%; left:50%;
          transform: translate(-50%, -50%);
          font-size: clamp(16px, 1vw + 14px, 20px);
          line-height:1;
          display:block; width:1em; height:1em; /* ensure consistent box */
          margin:0; padding:0;
          pointer-events:none;   /* so clicks hit the circle reliably */
        }
        /* Bootstrap icons render via ::before – normalize that too */
        .footer-adv .social-icons i::before { display:block; line-height:1; }

        .footer-adv .social-icons a:hover {
          transform: scale(1.08);
          box-shadow: 0 0 12px rgba(0,0,0,.25);
        }

        /* Brand backgrounds */
        .footer-adv .facebook { background:#1877f2; }
        .footer-adv .youtube { background:#ff0000; }
        .footer-adv .instagram {
          background: radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%,
            #fd5949 45%, #d6249f 60%, #285AEB 90%);
        }
        .footer-adv .twitter { background:#000; color:#fff; }
        .footer-adv .whatsapp { background:#25d366; }

        /* Store badges */
        .store-badge {
          height:45px; max-width:100%; width:auto;
          transition: transform .2s ease;
          filter: drop-shadow(0 2px 6px rgba(0,0,0,.25));
        }
        .store-badge:hover { transform: translateY(-1px) scale(1.03); }

        /* Back-to-top */
        .back-to-top-btn {
          position:fixed; right:20px; bottom:20px; background:#0d6efd; color:#fff;
          border:0; border-radius:50%; width:50px; height:50px;
          display:flex; align-items:center; justify-content:center;
          box-shadow:0 6px 18px rgba(0,0,0,.35);
          cursor:pointer; opacity:0; transform:scale(.8);
          transition:all .3s ease; z-index:999; font-size:20px;
        }
        .back-to-top-btn.show {opacity:1; transform:scale(1);}
        .back-to-top-btn:hover {background:#0056d2; box-shadow:0 0 18px #0d6efd;}
      `}</style>

      <div className="container py-5">
        <div className="row g-4 fade-in">
          {/* Column 1 - About */}
          <div className="col-12 col-md-5">
            <h5 className="fw-bold mb-2 d-flex align-items-center flex-wrap" style={{ gap: 8 }}>
              <i className="bi bi-buildings me-1" aria-hidden="true"></i>
              <span>DCM's Hostel Management</span>
            </h5>
            <p className="small mb-3">
              The all-in-one platform to manage hostels & PGs: bookings, rent,
              payments, food menu, complaints, staff, and tenant communications.
            </p>

            {/* App store badges */}
            <div className="d-flex gap-2 flex-wrap">
              <Link to="https://play.google.com/sstore" target="_blank" rel="noreferrer" aria-label="Google Play">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                  alt="Get it on Google Play"
                  className="store-badge"
                />
              </Link>
              <Link to="https://www.apple.com/app-sstore/" target="_blank" rel="noreferrer" aria-label="App Store">
                <img
                  src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                  alt="Download on the App Store"
                  className="store-badge"
                />
              </Link>
            </div>
          </div>

          {/* Column 2 - Quick Links */}
          <div className="col-6 col-md-3">
            <h6 className="fw-semibold">Quick Links</h6>
            <ul className="list-unstyled small mt-2">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/rooms">Daywise Bookings</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>


          {/* Column 4 - Contact & Social */}
          <div className="col-12 col-md-4">
            <h6 className="fw-semibold">Contact Us</h6>
            <p className="small mb-1">
              <i className="bi bi-geo-alt me-2"></i>
              Office #407 & 409, 4th Floor, Jain Sadguru Image's Capital Park, Madhapur, Hyderabad.
            </p>
            <p className="small mb-1">
              <i className="bi bi-envelope me-2"></i>
              <Link to="mailto:support@hostelapp.com">support@hostelapp.com</Link>
            </p>
            <p className="small mb-3">
              <i className="bi bi-telephone me-2"></i>
              <Link to="tel:+919876543210">+91 98765 43210</Link>
            </p>

            {/* Social icons */}
            <div className="social-icons mt-2">
              <Link to="https://facebook.com/hostelapp" target="_blank" rel="noreferrer" className="facebook" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </Link>
              <Link to="https://instagram.com/hostelapp" target="_blank" rel="noreferrer" className="instagram" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </Link>
              <Link to="https://x.com/hostelapp" target="_blank" rel="noreferrer" className="twitter" aria-label="X (Twitter)">
                <i className="bi bi-twitter-x"></i>
              </Link>
              <Link to="https://youtube.com/@hostelapp" target="_blank" rel="noreferrer" className="youtube" aria-label="YouTube">
                <i className="bi bi-youtube"></i>
              </Link>
              <Link to="https://wa.me/919876543210?text=Hi%20HostelApp" target="_blank" rel="noreferrer" className="whatsapp" aria-label="WhatsApp">
                <i className="bi bi-whatsapp"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom text */}
        <div className="mt-4 fade-in">
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
            <div className="small text-white text-center text-md-start">
              © {new Date().getFullYear()} DCM's Hostel Management. All rights reserved.
            </div>
            <div className="small d-flex gap-3 flex-wrap justify-content-center">
              <Link to="/privacy">Privacy</Link>
              <Link to="/terms">Terms</Link>
              <Link to="/support">Support</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Back-to-top */}
      <button
        className={`back-to-top-btn ${showTopBtn ? "show" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
      >
        ↑
      </button>
    </footer>
  );
}

export default Footer;
