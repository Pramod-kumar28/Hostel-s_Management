// src/AddTenant.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

/**
 * NOTE:
 * - Ensure your backend CORS allows http://localhost:3000 (or use CRA proxy during dev).
 * - Backend expects user_id and hostel_id (TenantProfileCreate). Make sure to fill them.
 */

// prefer REACT_APP_API_URL = "http://localhost:8000/api/v1" in .env for prod/dev
const API_BASE =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.replace(/\/$/, "")) ||
  "http://localhost:8000/api/v1";

/* small helper: try common storage keys for token */
function getRawToken() {
  const keys = [
    "token",
    "authToken",
    "access_token",
    "accessToken",
    "jwt",
    "auth_token",
    "auth",
    "sessionToken",
  ];
  for (const k of keys) {
    const v = localStorage.getItem(k) || sessionStorage.getItem(k);
    if (v) return String(v).replace(/^(Bearer|Token)\s+/i, "");
  }
  return null;
}

const AddTenant = () => {
  const [step, setStep] = useState(1);

  // form data
  const [formData, setFormData] = useState({
    full_name: "",
    date_of_birth: "", // YYYY-MM-DD
    gender: "",
    id_proof_type: "",
    id_proof_number: "",
    id_proof_file: null, // file to upload -> send as 'id_proof_file'
    guardian_name: "",
    guardian_phone: "",
    guardian_email: "",
    emergency_contact: "",
    user_id: "", // required by backend
    hostel_id: "", // required by backend
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  const fileName = (f) => (f && f.name ? f.name : "");

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const validateStep = (s) => {
    switch (s) {
      case 1:
        return (
          String(formData.full_name || "").trim() &&
          String(formData.date_of_birth || "").trim() &&
          String(formData.gender || "").trim()
        );
      case 2:
        return (
          String(formData.id_proof_type || "").trim() &&
          String(formData.id_proof_number || "").trim() &&
          formData.id_proof_file // file required
        );
      case 3:
        return (
          String(formData.guardian_name || "").trim() &&
          String(formData.guardian_phone || "").trim() &&
          String(formData.guardian_email || "").trim()
        );
      default:
        return true;
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    setSubmitError(null);
    setSubmitSuccess(null);

    // ensure all steps valid
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setSubmitError("Validation failed. Please complete all required fields in steps 1-3.");
      return;
    }

    // ensure required backend fields user_id & hostel_id are provided
    if (!String(formData.user_id).trim() || !String(formData.hostel_id).trim()) {
      setSubmitError("User ID and Hostel ID are required by the backend. Please provide them.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("full_name", String(formData.full_name).trim());
      fd.append("date_of_birth", String(formData.date_of_birth).trim() || "");
      fd.append("gender", String(formData.gender).trim() || "");
      fd.append("id_proof_type", String(formData.id_proof_type).trim() || "");
      fd.append("id_proof_number", String(formData.id_proof_number).trim() || "");
      // IMPORTANT: Send file using the field name expected by backend (id_proof_file)
      if (formData.id_proof_file) {
        fd.append("id_proof_file", formData.id_proof_file, formData.id_proof_file.name);
      }
      fd.append("guardian_name", String(formData.guardian_name).trim() || "");
      fd.append("guardian_phone", String(formData.guardian_phone).trim() || "");
      fd.append("guardian_email", String(formData.guardian_email).trim() || "");
      fd.append("emergency_contact", String(formData.emergency_contact).trim() || "");
      // user_id & hostel_id must be numbers for your pydantic model - cast to string (backend will parse)
      fd.append("user_id", String(formData.user_id));
      fd.append("hostel_id", String(formData.hostel_id));

      const url = `${API_BASE}/tenants`; // => http://localhost:8000/api/v1/tenants

      // DO NOT set Content-Type manually for FormData.
      const token = getRawToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // Debug log for dev
      // console.log("Submitting to:", url);
      const res = await axios.post(url, fd, {
        headers,
        timeout: 60000,
      });

      // success
      if (res && (res.status === 200 || res.status === 201)) {
        setSubmitSuccess("Tenant added successfully.");
        setStep(4);
      } else {
        // fallback - though axios should throw for non-2xx
        const msg =
          res?.data?.message ||
          res?.data?.detail ||
          (res?.data && typeof res.data === "object" ? JSON.stringify(res.data) : `Server returned ${res?.status}`);
        setSubmitError(msg);
      }
    } catch (err) {
      console.error("Submit tenant failed:", err);

      // axios network / CORS issue: err.request exists but no response
      if (err.request && !err.response) {
        setSubmitError(
          "Network error or CORS blocked the request. Ensure backend CORS allows http://localhost:3000, or use the CRA proxy during development."
        );
      } else if (err.response) {
        // backend responded with error status
        const data = err.response.data || {};
        const status = err.response.status;
        // prefer structured messages from backend
        const msg = data?.detail || data?.message || data?.error || JSON.stringify(data);
        setSubmitError(`Server ${status}: ${msg}`);
      } else {
        setSubmitError(err.message || "Submission failed");
      }
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    // no-op: keep for parity with previous code (you could prefill date_of_birth default if you want)
  }, []);

  return (
    <>
      <div className="page-wrapper">
        <div className="page-content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-sm-12">
                <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                  <h4 className="page-title">Tenant</h4>
                  <div>
                    <ol className="breadcrumb mb-0">
                      <li className="breadcrumb-item"><Link to="/admin/dashboard">stayway</Link></li>
                      <li className="breadcrumb-item active">Add-Tenant</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow">
              <div className="card-header">
                <h4 className="card-title">Add Tenant</h4>
              </div>
              <div className="card-body">
                {submitError && <div className="alert alert-danger">{submitError}</div>}
                {submitSuccess && <div className="alert alert-success">{submitSuccess}</div>}

                <nav>
                  <div className="nav nav-tabs">
                    <button type="button" className={`nav-link ${step === 1 ? "active" : ""}`} onClick={() => setStep(1)}>Personal</button>
                    <button
                      type="button"
                      className={`nav-link ${step === 2 ? "active" : ""}`}
                      disabled={!validateStep(1)}
                      onClick={() => setStep(2)}
                    >
                      ID Proof
                    </button>
                    <button
                      type="button"
                      className={`nav-link ${step === 3 ? "active" : ""}`}
                      disabled={!validateStep(2)}
                      onClick={() => setStep(3)}
                    >
                      Guardian
                    </button>
                    <button
                      type="button"
                      className={`nav-link ${step === 4 ? "active" : ""}`}
                      disabled={!validateStep(3)}
                      onClick={() => setStep(4)}
                    >
                      Confirm
                    </button>
                  </div>
                </nav>

                <div className="tab-content mt-3">
                  {/* Step 1 */}
                  {step === 1 && (
                    <div>
                      <h5>Personal Details</h5>
                      <div className="row">
                        <div className="col-md-12 mb-2">
                          <label>Full Name *</label>
                          <input type="text" name="full_name" className="form-control" value={formData.full_name} onChange={handleChange} />
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>Date of Birth *</label>
                          <input type="date" name="date_of_birth" className="form-control" value={formData.date_of_birth} onChange={handleChange} />
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>Gender *</label>
                          <select name="gender" className="form-select" value={formData.gender} onChange={handleChange}>
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>User ID (required)</label>
                          <input type="number" name="user_id" className="form-control" value={formData.user_id} onChange={handleChange} />
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>Hostel ID (required)</label>
                          <input type="number" name="hostel_id" className="form-control" value={formData.hostel_id} onChange={handleChange} />
                        </div>
                      </div>

                      <button type="button" className="btn btn-primary float-end mt-3" disabled={!validateStep(1)} onClick={() => setStep(2)}>Next</button>
                    </div>
                  )}

                  {/* Step 2 */}
                  {step === 2 && (
                    <div>
                      <h5>ID Proof</h5>
                      <div className="row">
                        <div className="col-md-6 mb-2">
                          <label>ID Proof Type *</label>
                          <select
                            name="id_proof_type"
                            className="form-select"
                            value={formData.id_proof_type}
                            onChange={handleChange}
                          >
                            <option value="">Select ID type</option>
                            <option value="Aadhar">Aadhar</option>
                            <option value="PAN">PAN</option>
                            <option value="Passport">Passport</option>
                            <option value="Voter ID">Voter ID</option>
                            <option value="Driving License">Driving License</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>ID Proof Number *</label>
                          <input type="text" name="id_proof_number" className="form-control" value={formData.id_proof_number} onChange={handleChange} />
                        </div>

                        <div className="col-md-12 mb-2">
                          <label>ID Proof Photo / Scan *</label>
                          <input type="file" name="id_proof_file" accept="image/*,application/pdf" className="form-control" onChange={handleChange} />
                          {fileName(formData.id_proof_file) && <small className="text-success">Selected: {fileName(formData.id_proof_file)}</small>}
                        </div>
                      </div>

                      <button type="button" className="btn btn-secondary mt-3" onClick={() => setStep(1)}>Previous</button>
                      <button type="button" className="btn btn-primary float-end mt-3" disabled={!validateStep(2)} onClick={() => setStep(3)}>Next</button>
                    </div>
                  )}

                  {/* Step 3 */}
                  {step === 3 && (
                    <div>
                      <h5>Guardian / Emergency</h5>
                      <div className="row">
                        <div className="col-md-6 mb-2">
                          <label>Guardian Name *</label>
                          <input type="text" name="guardian_name" className="form-control" value={formData.guardian_name} onChange={handleChange} />
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>Guardian Phone *</label>
                          <input type="text" name="guardian_phone" className="form-control" value={formData.guardian_phone} onChange={handleChange} />
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>Guardian Email *</label>
                          <input type="email" name="guardian_email" className="form-control" value={formData.guardian_email} onChange={handleChange} />
                        </div>

                        <div className="col-md-6 mb-2">
                          <label>Emergency Contact</label>
                          <input type="text" name="emergency_contact" className="form-control" value={formData.emergency_contact} onChange={handleChange} />
                        </div>
                      </div>

                      <button type="button" className="btn btn-secondary mt-3" onClick={() => setStep(2)}>Previous</button>
                      <button type="button" className="btn btn-primary float-end mt-3" disabled={!validateStep(3)} onClick={() => setStep(4)}>Next</button>
                    </div>
                  )}

                  {/* Step 4 */}
                  {step === 4 && (
                    <div>
                      <h5>Confirm Details</h5>
                      <ul className="list-group mb-3">
                        <li className="list-group-item">Full name: {formData.full_name}</li>
                        <li className="list-group-item">DOB: {formData.date_of_birth}</li>
                        <li className="list-group-item">Gender: {formData.gender}</li>
                        <li className="list-group-item">ID Type: {formData.id_proof_type}</li>
                        <li className="list-group-item">ID Number: {formData.id_proof_number}</li>
                        <li className="list-group-item">ID File: {fileName(formData.id_proof_file) || "-"}</li>
                        <li className="list-group-item">Guardian: {formData.guardian_name} • {formData.guardian_phone}</li>
                        <li className="list-group-item">Guardian Email: {formData.guardian_email}</li>
                        <li className="list-group-item">Emergency Contact: {formData.emergency_contact || "-"}</li>
                        <li className="list-group-item">User ID: {formData.user_id || "-"}</li>
                        <li className="list-group-item">Hostel ID: {formData.hostel_id || "-"}</li>
                      </ul>

                      <button type="button" className="btn btn-secondary mt-3" onClick={() => setStep(3)}>Previous</button>
                      <button type="button" className="btn btn-danger float-end mt-3" onClick={handleSubmit} disabled={submitting}>
                        {submitting ? "Submitting..." : "Finish"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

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
    </>
  );
};

export default AddTenant;