// import React, { useState } from "react";
// import { Link } from "react-router-dom";

// const Navbar = () => {
//   const [isOpen, setIsOpen] = useState(false);

//   const toggleMenu = () => setIsOpen(!isOpen);
//   const closeMenu = () => setIsOpen(false);

//   return (
//     <>
//       {/* Minimal styles to make it sticky and keep it above content */}
//       <style>{`
//         .navbar {
//             position: sticky;
//             top: 0;
//             z-index: 1000; /* keeps it above other content */
//           }
//       `}</style>

//       <nav className="navbar">
//         <div className="navbar__container">
//           {/* Left Logo */}
//           <div className="navbar__left">
//             <div className="navbar__logo">
//               <img
//                 src="/assets/images/logo.png"
//                 style={{ width: "110px", height: "65px" }}
//                 alt=""
//               />
//             </div>
//           </div>

//           {/* Center Menu (Desktop) */}
//           <div className="navbar__center navbar__menu--desktop">
//             <ul className="navbar__links">
//               <li>
//                 <Link to="/" onClick={closeMenu} className="navbar__link">
//                   Home
//                 </Link>
//               </li>
//               <li>
//                 <Link to="/about" onClick={closeMenu} className="navbar__link">
//                   About
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   to="/services"
//                   onClick={closeMenu}
//                   className="navbar__link"
//                 >
//                   Services
//                 </Link>
//               </li>
              
//               <li>
//                 <Link to="/contact" onClick={closeMenu} className="navbar__link">
//                   Contact
//                 </Link>
//               </li>
              
//             </ul>
//           </div>

//           {/* Right Buttons (Desktop) */}
//           <div className="navbar__right navbar__menu--desktop">
//             <Link to="/login" className="navbar__btn navbar__btn--login">
//               Login
//             </Link>
//             <Link to="/register" className="navbar__btn navbar__btn--register">
//               Sign Up
//             </Link>
//             <Link to="/download" className="navbar__btn navbar__btn--download">
//               Download App
//             </Link>
//           </div>

//           {/* Hamburger (Mobile) */}
//           <div
//             className="navbar__hamburger"
//             onClick={toggleMenu}
//             aria-label="Toggle menu"
//           >
//             ☰
//           </div>
//         </div>

//         {/* Mobile Full-Screen Menu */}
//         {isOpen && (
//           <div className="navbar__menu--mobile">
//             <Link to="/" onClick={closeMenu} className="navbar__link">
//               Home
//             </Link>
//             <Link to="/about" onClick={closeMenu} className="navbar__link">
//               About
//             </Link>
//             <Link to="/services" onClick={closeMenu} className="navbar__link">
//               Services
//             </Link>
            
//             <Link to="/contact" onClick={closeMenu} className="navbar__link">
//               Contact
//             </Link>
            

//             <Link
//               to="/login"
//               className="navbar__btn navbar__btn--login"
//               onClick={closeMenu}
//             >
//               Login
//             </Link>
//             <Link
//               to="/register"
//               className="navbar__btn navbar__btn--register"
//               onClick={closeMenu}
//             >
//               Sign Up
//             </Link>
//             <Link
//               to="https://your-download-link.com/app.apk"
//               className="navbar__btn navbar__btn--download"
//               onClick={closeMenu}
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               Download App
//             </Link>
//           </div>
//         )}
//       </nav>
//     </>
//   );
// };

// export default Navbar;












import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const closeBtnRef = useRef(null);

  const toggleMenu = () => setIsOpen((s) => !s);
  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    const onScroll = () => setIsSticky(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = isOpen ? "hidden" : prev || "";
    return () => (document.body.style.overflow = prev);
  }, [isOpen]);

  // Close on Escape & focus the Back button when menu opens
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeMenu();
    if (isOpen) {
      window.addEventListener("keydown", onKey);
      setTimeout(() => closeBtnRef.current?.focus(), 0);
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <>
      <nav className={`navbar ${isSticky ? "sticky" : ""}`}>
        <style>{`
          :root{
            /* ↓↓↓ Smaller heights */
            --navH: 64px;          
            --navH-mobile: 58px;

            --ink:#0b1a39;
            --blue:#0d6efd;
            --blue-100:#e8f1ff;
          }

          .navbar{
            position:fixed; inset:0 0 auto 0;
            height:var(--navH);
            background:#fff;
            display:flex; align-items:center;
            z-index:1000;
            transition: box-shadow .25s ease;
          }
          .navbar.sticky{ box-shadow:0 6px 18px rgba(0,0,0,.08); }

          .navbar__container{
            width:100%; max-width:1440px; margin:0 auto; padding:0 60px; /* tighter side padding */
            display:grid; grid-template-columns:auto 0.5fr auto;
            align-items:center; gap:7px;
          }

          /* Use a larger fraction of the bar height */
.navbar__logo img{
  height: calc(var(--navH) - 4px); /* was calc(var(--navH) - 12px) */
  width: auto;
  max-width: 100%;
  margin-left: 6px;
  object-fit: contain;
  display: block;
} 
  @media (max-width: 900px){
    .navbar__container{
      padding:0 12px;
    }
  }


          .navbar__menu--desktop{ display:flex; justify-content:center; }
          .navbar__links{ display:flex; gap:22px; list-style:none; margin:0; padding:0; }
          .navbar__link{
            color:var(--ink); text-decoration:none; font-weight:600; letter-spacing:.2px;
            padding:6px 2px; position:relative; font-size:0.96rem; /* slightly smaller text */
          }
          .navbar__link::after{
            content:""; position:absolute; left:0; bottom:-6px; height:2px; width:0%;
            background:var(--blue); transition:width .22s ease;
          }
          .navbar__link:hover::after{ width:100%; }
          .navbar__link:hover{ color:var(--blue); }

          .navbar__actions{ display:flex; align-items:center; }
          .navbar__btn{
            padding:8px 14px; border-radius:10px; font-weight:700; font-size:0.95rem;
            border:2px solid #c7ced6; background:#fff; color:var(--ink);
            margin-left:10px; cursor:pointer; transition: background .2s, border-color .2s, color .2s, transform .08s;
          }
          .navbar__btn:active{ transform: translateY(1px); }

          .navbar__btn--outline:hover{
            background:linear-gradient(135deg,#173777, #1441a4);
            border-color:transparent;
            color:#fff;
          }
          .navbar__btn--getintouch{ border-color:var(--blue); background:var(--blue); color:#fff; }
          .navbar__btn--getintouch:hover{ background:var(--ink); color:#fff; }

          .navbar__hamburger{
            display:none;
            grid-column:3; justify-self:end;
            width:38px; height:38px; border:0; background:transparent; cursor:pointer;
            align-items:center; justify-content:center; flex-direction:column; gap:6px;
          }
          .navbar__hamburger .bar{
            display:block; width:24px; height:3px; background:var(--ink); border-radius:2px;
            transition: transform .22s ease, opacity .22s ease;
          }
          .navbar__hamburger.open .bar:nth-child(1){ transform:translateY(6px) rotate(45deg); }
          .navbar__hamburger.open .bar:nth-child(2){ opacity:0; }
          .navbar__hamburger.open .bar:nth-child(3){ transform:translateY(-6px) rotate(-45deg); }

          .navbar__menu--mobile{
            position:fixed; inset:0; background:#fff; z-index:1200;
            display:flex; flex-direction:column; align-items:center; gap:16px;
            padding: calc(var(--navH) + 10px) 16px 20px;
            overflow-y:auto; -webkit-overflow-scrolling:touch;
            animation: slideDown .22s ease;
          }
          @keyframes slideDown{ from{ transform:translateY(-8px); opacity:.95; } to{ transform:translateY(0); opacity:1; } }

          .navbar__mobile-top{
            position:fixed; top:0; left:0; right:0; height:var(--navH);
            display:grid; grid-template-columns:auto 1fr auto; align-items:center;
            gap:8px; padding:0 10px; background:#fff; box-shadow:0 6px 18px rgba(0,0,0,.08);
            z-index:1300;
          }
          .navbar__mobile-btn{
            appearance:none; border:1px solid #e6e9ee; background:#fff; color:var(--ink);
            border-radius:10px; height:36px; padding:0 10px; font-weight:700; cursor:pointer; font-size:0.95rem;
          }
          .navbar__mobile-btn:hover{ border-color:var(--ink); }
          .navbar__mobile-title{
            text-align:center; font-weight:800; letter-spacing:.2px; font-size:0.98rem;
          }

          .navbar_menu--mobile .navbar_link{
            width:min(520px,92vw); text-align:center;
            font-size:1.05rem; font-weight:700; color:var(--ink);
            padding:10px 6px; text-decoration:none; border-bottom:1px dashed #e8edf3;
          }
          .navbar_menu--mobile .navbar_link:last-of-type{ border-bottom:0; }
          .navbar_menu--mobile .navbar_btn{ width:min(520px,92vw); }

          @media (max-width: 992px){
            :root{ --navH: var(--navH-mobile); }
            .navbar__menu--desktop{ display:none; }
            .navbar__actions{ display:none; }
            .navbar__hamburger{ display:flex; }
            .navbar__link { font-size:2rem; } 
          }
        `}</style>

        <div className="navbar__container">
          <Link to="/" className="navbar__logo" aria-label="DCM Home">
            <img src="assets/images/logo.png" alt="DCM Logo" />
          </Link>

          <div className="navbar__menu--desktop">
            <ul className="navbar__links">
              <li><Link to="/" className="navbar__link">Home</Link></li>
              <li><Link to="/services" className="navbar__link">Services</Link></li>
              <li><Link to="/about" className="navbar__link">About Us</Link></li>
              <li><Link to="/contact" className="navbar__link">Contact Us</Link></li>
            </ul>
          </div>

          <div className="navbar__actions">
            <Link to="/login" className="navbar__btn navbar__btn--outline">Log in</Link>
            <Link to="/register" className="navbar__btn navbar__btn--outline">Sign Up</Link>
            <Link to="/contact" className="navbar__btn navbar__btn--getintouch">Get in Touch</Link>
          </div>

          <button
            className={`navbar__hamburger ${isOpen ? "open" : ""}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <span className="bar" />
            <span className="bar" />
            <span className="bar" />
          </button>
        </div>
      </nav>

      {/* Spacer to offset fixed navbar height */}
      <div style={{ height: "var(--navH)" }} aria-hidden="true" />

      {isOpen && (
        <>
          <div className="navbar__mobile-top">
            <button
              ref={closeBtnRef}
              className="navbar__mobile-btn"
              onClick={closeMenu}
              aria-label="Close menu"
            >
              ← Back
            </button>
            <div className="navbar__mobile-title">Menu</div>
            <button
              className="navbar__mobile-btn"
              onClick={closeMenu}
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <div
            id="mobile-menu"
            className="navbar__menu--mobile"
            role="dialog"
            aria-modal="true"
          >
            <Link to="/" className="navbar__link" onClick={closeMenu}>Home</Link>
            <Link to="/services" className="navbar__link" onClick={closeMenu}>Services</Link>
            <Link to="/about" className="navbar__link" onClick={closeMenu}>About Us</Link>
            <Link to="/contact" className="navbar__link" onClick={closeMenu}>Contact Us</Link>

            <Link to="/login" className="navbar__btn navbar__btn--outline" onClick={closeMenu}>Log in</Link>
            <Link to="/register" className="navbar__btn navbar__btn--outline" onClick={closeMenu}>Sign Up</Link>
            <Link to="/contact" className="navbar__btn navbar__btn--getintouch" onClick={closeMenu}>Get in Touch</Link>
          </div>
        </>
      )}
    </>
  );
};

export default Navbar;