import React, { useState, useRef, useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

function Rooms() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    hostel: '',
    bookingDate: '',
  });

  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [showOtpLogin, setShowOtpLogin] = useState(false);
  const [otpFormData, setOtpFormData] = useState({ contact: '', otp: '', step: 1 });

  const locations = ['Madhapur', 'Gachibowli', 'Hitech City', 'Kukatpally'];

  const hostelData = [
    { name: 'Sunrise Coliving', location: 'Madhapur', roomsAvailable: true, img: 'https://images.unsplash.com/photo-1623334663819-1bb79f9f03f8?w=600&auto=format&fit=crop&q=60', pricePerDay: 1200, contact: '9253626782' },
    { name: "Snehita Working Women's Hostel", location: 'Hitech City', roomsAvailable: true, img: 'https://plus.unsplash.com/premium_photo-1753795570752-aea0653f51b4?w=600&auto=format&fit=crop&q=60', pricePerDay: 1500, contact: '8571380735' },
    { name: "Sagar Luxury Men's PG", location: 'Gachibowli', roomsAvailable: true, img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&auto=format&fit=crop&q=60', pricePerDay: 1000, contact: '9351673456' },
    { name: "SVS Men's PG Hostel", location: 'Kukatpally', roomsAvailable: false, img: 'https://images.unsplash.com/photo-1698754649930-19245697e02e?w=600&auto=format&fit=crop&q=60', pricePerDay: 900, contact: '6251961041' },
    { name: 'Elite Girls Hostel', location: 'Madhapur', roomsAvailable: true, img: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&auto=format&fit=crop&q=60', pricePerDay: 1300, contact: '9378016280' },
    { name: 'GreenTree Coliving', location: 'Gachibowli', roomsAvailable: true, img: 'https://images.unsplash.com/photo-1698754649930-19245697e02e?w=600&auto=format&fit=crop&q=60', pricePerDay: 1100, contact: '8460142790' },
    { name: 'Phoenix Stay', location: 'Hitech City', roomsAvailable: true, img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=60', pricePerDay: 1400, contact: '6381096345' },
    { name: 'Tranquil Living', location: 'Kukatpally', roomsAvailable: false, img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&auto=format&fit=crop&q=60', pricePerDay: 1000, contact: '836179539' },
  ];

 

  const filteredHostels = formData.location
    ? hostelData.filter((hostel) => hostel.location === formData.location)
    : [];

  const bannerScrollRef = useRef(null);

  useEffect(() => {
    const scrollContainer = bannerScrollRef.current;
    let scrollLeft = 0;
    let req;

    const step = () => {
      if (scrollContainer) {
        scrollLeft += 1;
        if (scrollLeft >= scrollContainer.scrollWidth / 2) scrollLeft = 0;
        scrollContainer.scrollLeft = scrollLeft;
        req = requestAnimationFrame(step);
      }
    };

    req = requestAnimationFrame(step);
    return () => cancelAnimationFrame(req);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'location') {
      setFormData((prev) => ({
        ...prev,
        location: value,
        hostel: '',
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Save user
    setRegisteredUsers(prev => [...prev, formData]);

    alert(
      `Registration Successful!\n\nName: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nLocation: ${formData.location}\nHostel: ${formData.hostel}\nBooking Date: ${formData.bookingDate}`
    );

    setFormData({
      name: '',
      email: '',
      phone: '',
      location: '',
      hostel: '',
      bookingDate: '',
    });
  };
  const [isPaused, setIsPaused] = useState(false);
const cardsContainerRef = useRef(null);

useEffect(() => {
  const container = cardsContainerRef.current;
  if (!container) return;

  let scrollLeft = 0;
  const scrollSpeed = 1;
  let animationFrameId;

  const step = () => {
    if (!isPaused) {
      scrollLeft += scrollSpeed;
      if (scrollLeft >= container.scrollWidth / 2) scrollLeft = 0;
      container.scrollLeft = scrollLeft;
    }
    animationFrameId = requestAnimationFrame(step);
  };

  animationFrameId = requestAnimationFrame(step);
  return () => cancelAnimationFrame(animationFrameId);
}, [isPaused]);


  // ✅ OTP Functions
  const handleSendOtp = (e) => {
    e.preventDefault();
    const exists = registeredUsers.some(
      (user) => user.email === otpFormData.contact || user.phone === otpFormData.contact
    );
    if (!exists) {
      alert("User not found. Please register first.");
      return;
    }
    alert(`OTP sent to ${otpFormData.contact}`);
    setOtpFormData((prev) => ({ ...prev, step: 2 }));
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const user = registeredUsers.find(
      (u) => u.email === otpFormData.contact || u.phone === otpFormData.contact
    );
    if (!user) {
      alert("Invalid login.");
      return;
    }
    alert(`Logged in as ${user.name}`);
    setOtpFormData({ contact: '', otp: '', step: 1 });
    setShowOtpLogin(false);
  };

  return (
    <div className="hostel">
      <Navbar />

      {/* Banner */}
      <div className="hostel__banner">
        <div className="hostel__banner-title"></div>
      </div>

      {/* Auto-Scrolling Text */}
      <div className="hostel__scrolling-text" ref={bannerScrollRef}>
        <h2>Welcome To One Day Hostel Booking</h2>
        <p>
          Welcome to our Hostel Booking Portal, your one-stop solution for comfortable and affordable stays...
        </p>
      </div>

      {/* Registration / OTP Section */}
      <section className="hostel__registration">
        <h2 className="hostel__registration-heading">Booking</h2>

        {!showOtpLogin ? (
          <form className="hostel__form" onSubmit={handleSubmit}>
            <label className="hostel__form-label">Full Name:
              <input className="hostel__form-input" type="text" name="name" value={formData.name} onChange={handleChange} required />
            </label>

            <label className="hostel__form-label">Email Address:
              <input className="hostel__form-input" type="email" name="email" value={formData.email} onChange={handleChange} required />
            </label>

            <label className="hostel__form-label">Phone Number:
              <input className="hostel__form-input" type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
            </label>

            <label className="hostel__form-label">Select Location:
              <select className="hostel__form-select" name="location" value={formData.location} onChange={handleChange} required>
                <option value="">-- Choose Location --</option>
                {locations.map((loc, i) => (
                  <option key={i} value={loc}>{loc}</option>
                ))}
              </select>
            </label>

            <label className="hostel__form-label">Select Hostel:
              <select className="hostel__form-select" name="hostel" value={formData.hostel} onChange={handleChange} required disabled={!formData.location}>
                <option value="">-- Choose Hostel --</option>
                {filteredHostels.length > 0 ? (
                  filteredHostels.map((hostel, i) => (
                    <option key={i} value={hostel.name}>{hostel.name}</option>
                  ))
                ) : (
                  <option disabled>No hostels available</option>
                )}
              </select>
            </label>

            <label className="hostel__form-label">Booking Date:
              <input className="hostel__form-input" type="date" name="bookingDate" value={formData.bookingDate} onChange={handleChange} required />
            </label>

            <button className="hostel__btn hostel__btn--primary" type="submit">Register Now</button>

            <p className="hostel__signin-link">
              Already have an account? <span className="hostel__signin-btn" onClick={() => setShowOtpLogin(true)}>Sign In</span>
            </p>
          </form>
        ) : (
          <div className="hostel__otp-login">
            <h3>OTP Login</h3>

            {otpFormData.step === 1 ? (
              <form onSubmit={handleSendOtp} className="step-container">
                <label>
                  Enter Email or Phone:
                  <input
                    type="text"
                    name="contact"
                    value={otpFormData.contact}
                    onChange={(e) =>
                      setOtpFormData((prev) => ({ ...prev, contact: e.target.value }))
                    }
                    required
                  />
                </label>
                <button type="submit" className="btn-send">Send OTP</button>
                <button type="button" onClick={() => setShowOtpLogin(false)} className="btn-back">
                  Back to Register
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="step-container">
                <label>
                  Enter OTP:
                  <input
                    type="text"
                    name="otp"
                    value={otpFormData.otp}
                    onChange={(e) =>
                      setOtpFormData((prev) => ({ ...prev, otp: e.target.value }))
                    }
                    required
                  />
                </label>
                <button type="submit" className="btn-verify">Verify OTP</button>
                <button type="button" onClick={() => setShowOtpLogin(false)} className="btn-back">
                  Back to Register
                </button>
              </form>
            )}
          </div>
        )}
      </section>

      {/* Hostel Cards */}
      <RoomAvailability selectedLocation={formData.location} hostelData={hostelData} />

      <Footer />
    </div>
  );
}

// =================================
// Room Availability Component
// =================================
const RoomAvailability = ({ selectedLocation, hostelData }) => {
  const cardsContainerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [flippedIndex, setFlippedIndex] = useState(null);

  const filteredHostels = selectedLocation
    ? hostelData.filter((hostel) => hostel.location === selectedLocation)
    : hostelData;

  const displayHostels = selectedLocation
    ? filteredHostels
    : [...filteredHostels, ...filteredHostels];

  useEffect(() => {
    const container = cardsContainerRef.current;
    if (!container || selectedLocation) return;

    let animationFrameId;
    let scrollLeft = container.scrollWidth / 2;
    const scrollSpeed = 1;

    const step = () => {
      if (!isPaused) {
        scrollLeft -= scrollSpeed;
        if (scrollLeft <= 0) scrollLeft = container.scrollWidth / 2;
        container.scrollLeft = scrollLeft;
      }
      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, filteredHostels, selectedLocation]);

  return (
    <section className="hostel__availability">
      <h2 className="hostel__availability-heading">
        {selectedLocation ? `Hostels in ${selectedLocation}` : "Available Hostels"}
      </h2>

      <div
        className="hostel__availability-cards"
        ref={cardsContainerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {displayHostels.map((hostel, index) => (
          <div
            key={index}
            className={`card-container ${flippedIndex === index ? "flipped" : ""}`}
            onClick={() => setFlippedIndex(flippedIndex === index ? null : index)}
          >
            <div className="card-inner">
              {/* FRONT SIDE */}
              <div className="card-front">
                <img src={hostel.img} alt={hostel.name} />
                <h3>{hostel.name}</h3>
                <p>{hostel.location}</p>
                <p><strong>{hostel.roomsAvailable ? "Rooms Available" : "Fully Booked"}</strong></p>
              </div>

              {/* BACK SIDE */}
              <div className="card-back">
                <h3>{hostel.name}</h3>
                <p><strong>Location:</strong> {hostel.location}</p>
                <p><strong>Availability:</strong> {hostel.roomsAvailable ? "Available" : "Full"}</p>
                <p><strong>Price per Day:</strong> ₹{hostel.pricePerDay}</p>
                <p><strong>Contact:</strong> {hostel.contact}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Rooms;