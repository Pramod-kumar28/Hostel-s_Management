import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function AddHostel({ onAdd }) {
  const currentYear = new Date().getFullYear();

  const [formData, setFormData] = useState({
    name: "",
    hostelType: "",
    // Address (split)
    infoHouseNo: "",
    infoArea: "",
    infoLandmark: "",
    infoCity: "",
    infoState: "",
    infoPincode: "",
    // Owner
    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",
    // Other
    active: true,
    noOfFloors: "",
    noOfRooms: "",
    // Image
    imageFile: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // Pincode lookup UI helpers
  const [pinFetching, setPinFetching] = useState(false);
  const [pinError, setPinError] = useState("");
  const lastLookedUpPin = useRef("");

  function handleChange(e) {
    const { name, value } = e.target;

    // Force pincode to be numeric & max 6 digits
    if (name === "infoPincode") {
      const onlyDigits = value.replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, [name]: onlyDigits }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, imageFile: file }));
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImagePreview(null);
    }
  }

  // helper for dropdown presets
  function setPreset(field, val) {
    setFormData((prev) => ({ ...prev, [field]: String(val) }));
  }

  // Cleanup preview URL on unmount/changes
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // ---- Pincode -> City/State auto-fill ----
  async function lookupPincode(pincode) {
    if (!/^\d{6}$/.test(pincode)) return;
    // Prevent duplicate lookups for same value
    if (lastLookedUpPin.current === pincode) return;

    setPinError("");
    setPinFetching(true);
    try {
      const res = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`);
      const payload = Array.isArray(res.data) ? res.data[0] : null;

      if (payload?.Status === "Success" && Array.isArray(payload.PostOffice) && payload.PostOffice.length) {
        // Prefer the first PostOffice; you can add a dropdown if you want to let user pick.
        const office = payload.PostOffice[0];
        setFormData((prev) => ({
          ...prev,
          infoCity: office?.District || prev.infoCity,
          infoState: office?.State || prev.infoState,
        }));
        lastLookedUpPin.current = pincode;
      } else {
        setPinError("Invalid pincode or no data found.");
      }
    } catch (err) {
      console.error("Pincode lookup failed:", err);
      setPinError("Could not fetch location for this pincode.");
    } finally {
      setPinFetching(false);
    }
  }

  // Auto lookup when user reaches 6 digits
  useEffect(() => {
    if (formData.infoPincode.length === 6) {
      lookupPincode(formData.infoPincode);
    }
  }, [formData.infoPincode]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name) {
      alert("Please fill in required fields (Hostel Name).");
      return;
    }

    const newHostel = {
      id: Date.now(), // temporary ID for frontend
      name: formData.name,
      hostelType: formData.hostelType,
      address: {
        houseNo: formData.infoHouseNo,
        area: formData.infoArea,
        landmark: formData.infoLandmark,
        city: formData.infoCity,
        state: formData.infoState,
        pincode: formData.infoPincode,
      },
      owner: {
        name: formData.ownerName,
        phone: formData.ownerPhone,
        email: formData.ownerEmail,
      },
      active: formData.active,
      noOfFloors: formData.noOfFloors ? parseInt(formData.noOfFloors, 10) : 0,
      noOfRooms: formData.noOfRooms ? parseInt(formData.noOfRooms, 10) : 0,
    };

    try {
      setLoading(true);
      let res;

      if (formData.imageFile) {
        const fd = new FormData();
        // Send structured JSON + file
        fd.append("payload", JSON.stringify(newHostel));
        fd.append("image", formData.imageFile);
        res = await axios.post("/api/hostels", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await axios.post("/api/hostels", newHostel, {
          headers: { "Content-Type": "application/json" },
        });
      }

      if (res?.data) {
        alert("Hostel added successfully (saved in backend)!");
        onAdd?.(res.data);
      } else {
        throw new Error("Invalid response from backend");
      }
    } catch (err) {
      console.error("Error saving hostel:", err);
      alert("Failed to save hostel to backend, saved locally instead.");
      onAdd?.(newHostel); // fallback
    } finally {
      setLoading(false);
      // Reset form
      setFormData({
        name: "",
        hostelType: "",
        infoHouseNo: "",
        infoArea: "",
        infoLandmark: "",
        infoCity: "",
        infoState: "",
        infoPincode: "",
        ownerName: "",
        ownerPhone: "",
        ownerEmail: "",
        active: true,
        noOfFloors: "",
        noOfRooms: "",
        imageFile: null,
      });
      setImagePreview(null);
      setPinError("");
      setPinFetching(false);
      lastLookedUpPin.current = "";
    }
  }

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          <h4 className="page-title mb-4">Add New Hostel</h4>

          <form className="card p-4 shadow-sm" onSubmit={handleSubmit}>
            <div className="row">
              {/* Hostel Name */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Hostel Name *</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Hostel Type Dropdown */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Hostel Type</label>
                <select
                  className="form-select"
                  name="hostelType"
                  value={formData.hostelType}
                  onChange={handleChange}
                >
                  <option value="">Select Hostel Type</option>
                  <option value="Boys">Boys Hostel</option>
                  <option value="Girls">Girls Hostel</option>
                  <option value="Mixed">Colive Hostel</option>
                </select>
              </div>

              {/* Image Upload */}
              <div className="col-md-12 mb-3">
                <label className="form-label">Hostel Photo *</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleImageChange}
                  required
                />
                {imagePreview && (
                  <div className="mt-3">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        maxWidth: "240px",
                        height: "auto",
                        borderRadius: "8px",
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Address - split fields */}
              <h5 className="mt-3">Address</h5>

              <div className="col-md-3 mb-3">
                <label className="form-label">House No/Door No</label>
                <input
                  type="text"
                  className="form-control"
                  name="infoHouseNo"
                  value={formData.infoHouseNo}
                  onChange={handleChange}
                  placeholder="e.g., 12-3-45"
                />
              </div>

              <div className="col-md-5 mb-3">
                <label className="form-label">Area / Street</label>
                <input
                  type="text"
                  className="form-control"
                  name="infoArea"
                  value={formData.infoArea}
                  onChange={handleChange}
                  placeholder="e.g., Uppuguntapalli Main Rd"
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Landmark</label>
                <input
                  type="text"
                  className="form-control"
                  name="infoLandmark"
                  value={formData.infoLandmark}
                  onChange={handleChange}
                  placeholder="Near bus stand"
                />
              </div>

              <div className="col-md-4 mb-2">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-control"
                  name="infoCity"
                  value={formData.infoCity}
                  onChange={handleChange}
                  readOnly
                />
              </div>

              <div className="col-md-4 mb-2">
                <label className="form-label">State</label>
                <input
                  type="text"
                  className="form-control"
                  name="infoState"
                  value={formData.infoState}
                  onChange={handleChange}
                  readOnly
                />
              </div>

              <div className="col-md-4 mb-1">
                <label className="form-label">Pincode</label>
                <input
                  type="text"
                  className="form-control"
                  name="infoPincode"
                  value={formData.infoPincode}
                  onChange={handleChange}
                  onBlur={() => lookupPincode(formData.infoPincode)}
                  inputMode="numeric"
                  placeholder="e.g., 516001"
                />
                <small className="text-muted">
                  Enter 6 digits to auto-fill City & State.
                </small>
                {pinFetching && (
                  <div className="form-text">Looking up pincode…</div>
                )}
                {pinError && (
                  <div className="form-text text-danger">{pinError}</div>
                )}
              </div>

              {/* Owner Details */}
              <h5 className="mt-4">Owner Details</h5>
              <div className="col-md-4 mb-3">
                <label className="form-label">Owner Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Owner Phone</label>
                <input
                  type="text"
                  className="form-control"
                  name="ownerPhone"
                  value={formData.ownerPhone}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Owner Email</label>
                <input
                  type="email"
                  className="form-control"
                  name="ownerEmail"
                  value={formData.ownerEmail}
                  onChange={handleChange}
                />
              </div>

              {/* Floors */}
              <div className="col-md-6 mb-3">
                <label className="form-label">No. of Floors</label>
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    name="noOfFloors"
                    value={formData.noOfFloors}
                    onChange={handleChange}
                  />
                  <select
                    className="form-select"
                    onChange={(e) => setPreset("noOfFloors", e.target.value)}
                    value={
                      ["1", "2", "3", "4", "5", "6", "10"].includes(
                        formData.noOfFloors
                      )
                        ? formData.noOfFloors
                        : ""
                    }
                  >
                    <option value="">Presets</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="10">10</option>
                  </select>
                </div>
              </div>

              {/* Rooms */}
              <div className="col-md-6 mb-3">
                <label className="form-label">No. of Rooms</label>
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    name="noOfRooms"
                    value={formData.noOfRooms}
                    onChange={handleChange}
                  />
                  <select
                    className="form-select"
                    onChange={(e) => setPreset("noOfRooms", e.target.value)}
                    value={
                      ["10", "20", "50", "100"].includes(formData.noOfRooms)
                        ? formData.noOfRooms
                        : ""
                    }
                  >
                    <option value="">Presets</option>
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <button type="submit" className="btn btn-outline-primary me-2" disabled={loading}>
                {loading ? "Saving..." : "Add Hostel"}
              </button>
              <button
                type="reset"
                className="btn btn-outline-secondary"
                onClick={() => {
                  setFormData({
                    name: "",
                    hostelType: "",
                    infoHouseNo: "",
                    infoArea: "",
                    infoLandmark: "",
                    infoCity: "",
                    infoState: "",
                    infoPincode: "",
                    ownerName: "",
                    ownerPhone: "",
                    ownerEmail: "",
                    active: true,
                    noOfFloors: "",
                    noOfRooms: "",
                    imageFile: null,
                  });
                  setImagePreview(null);
                  setPinError("");
                  setPinFetching(false);
                  lastLookedUpPin.current = "";
                }}
              >
                Reset
              </button>
            </div>
          </form>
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
  );
}
