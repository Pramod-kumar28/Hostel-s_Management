
// src/Hostels.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_BASE = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

const FALLBACK_HOSTELS = [
  {
    id: 1,
    name: "Sunrise Hostel",
    subscriptionAmount: 2499,
    subscribedOn: "2024-09-15",
    location: "MG Road, Kadapa, Andhra Pradesh",
    info: "A clean, secure hostel with Wi-Fi, mess facilities and 24/7 security.",
    owner: { name: "Ravi Kumar", phone: "+91 99033 9073", email: "ravi@gmail.com" },
    active: true,
  },
  {
    id: 2,
    name: "Green Valley Hostel",
    subscriptionAmount: 2999,
    subscribedOn: "2024-07-20",
    location: "MG Road, Bangalore, Karnataka",
    info: "Secure and comfortable hostel for students.",
    owner: { name: "Suresh Rao", phone: "+91 98765 43210", email: "suresh@gmail.com" },
    active: true,
  },
  {
    id: 3,
    name: "Blue Sky Hostel",
    subscriptionAmount: 2799,
    subscribedOn: "2024-08-10",
    location: "Anna Nagar, Chennai, Tamil Nadu",
    info: "Affordable hostel near college with all basic facilities.",
    owner: { name: "Anil Kumar", phone: "+91 91234 56789", email: "anil@gmail.com" },
    active: false,
  },
];

export default function Hostels() {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI state
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);

  // fetch hostels from backend once
  useEffect(() => {
    let mounted = true;
    const fetchHostels = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `${API_BASE || ""}/api/hostels`;
        const res = await axios.get(url);
        if (!mounted) return;
        if (res && Array.isArray(res.data)) {
          setHostels(res.data);
        } else {
          console.warn("Unexpected /api/hostels response shape, using fallback", res && res.data);
          setHostels(FALLBACK_HOSTELS);
          setError("Unexpected server response — using fallback data.");
        }
      } catch (err) {
        console.warn("Failed to fetch hostels:", err?.message || err);
        setHostels(FALLBACK_HOSTELS);
        setError("Failed to load hostels from server. Using fallback data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchHostels();
    return () => { mounted = false; };
  }, []);

  // defensive array wrapper
  const safeHostels = useMemo(() => (Array.isArray(hostels) ? hostels : []), [hostels]);

  // Add hostel (frontend + backend)
  async function addHostel(newHostel) {
    // optimistic: add locally with temporary id
    const tempId = Date.now() * -1;
    const temp = { ...newHostel, id: tempId };
    setHostels((prev) => [...prev, temp]);

    try {
      const url = `${API_BASE || ""}/api/hostels`;
      const res = await axios.post(url, newHostel);
      if (res && res.data) {
        // replace temp with server object (by id or data)
        setHostels((prev) => prev.map((h) => (h.id === tempId ? res.data : h)));
      } else {
        // If server didn't return created object, refetch
        await reloadHostels();
      }
    } catch (err) {
      console.error("POST /api/hostels failed:", err);
      // rollback
      setHostels((prev) => prev.filter((h) => h.id !== tempId));
      alert("Failed to add hostel. See console for details.");
    }
  }

  // reload hostels from server (useful as rollback or refresh)
  async function reloadHostels() {
    setLoading(true);
    setError(null);
    try {
      const url = `${API_BASE || ""}/api/hostels`;
      const res = await axios.get(url);
      if (Array.isArray(res.data)) setHostels(res.data);
    } catch (err) {
      console.warn("reloadHostels failed:", err);
      setHostels(FALLBACK_HOSTELS);
      setError("Failed to reload hostels from server.");
    } finally {
      setLoading(false);
    }
  }

  // toggle status (optimistic with PATCH)
  async function toggleStatus(id, status) {
    const snapshot = JSON.parse(JSON.stringify(hostels));
    setHostels((prev) => prev.map((h) => (h.id === id ? { ...h, active: status } : h)));

    try {
      const url = `${API_BASE || ""}/api/hostels/${id}`;
      // using PATCH for partial update
      await axios.patch(url, { active: status });
    } catch (err) {
      console.error("PATCH /api/hostels/:id failed:", err);
      // rollback
      setHostels(snapshot);
      alert("Failed to update status. Reverted change.");
    }
  }

  // Update hostel locally (and optionally save to backend)
  function updateHostelLocal(id, updatedData) {
    setHostels((prev) => prev.map((h) => (h.id === id ? { ...h, ...updatedData } : h)));
  }

  // Save changes from modal (PUT to backend)
  async function saveChanges() {
    if (!editData?.id) {
      console.warn("Cannot save: missing id on editData", editData);
      return;
    }

    setSaving(true);
    const snapshot = JSON.parse(JSON.stringify(hostels));
    // optimistic local update
    updateHostelLocal(editData.id, editData);

    try {
      const url = `${API_BASE || ""}/api/hostels/${editData.id}`;
      const res = await axios.put(url, editData);
      if (res && res.data) {
        // ensure local state matches server response
        setHostels((prev) => prev.map((h) => (h.id === editData.id ? res.data : h)));
        setSelected(res.data);
        setShowModal(false);
        setEditMode(false);
      } else {
        // if server didn't return object, reload
        await reloadHostels();
        setShowModal(false);
        setEditMode(false);
      }
    } catch (err) {
      console.error("PUT /api/hostels/:id failed:", err);
      setHostels(snapshot); // rollback
      alert("Failed to save changes. Reverted.");
    } finally {
      setSaving(false);
    }
  }

  // open modal and ensure owner exists
  function openDetails(hostel) {
    const ownerSafe = hostel?.owner ?? { name: "", phone: "", email: "" };
    const safeHostel = { ...hostel, owner: ownerSafe };
    setSelected(safeHostel);
    setEditData(safeHostel);
    setShowModal(true);
    setEditMode(false);
  }

  function closeDetails() {
    setShowModal(false);
    setSelected(null);
    setEditMode(false);
    setEditData({});
  }

  function handleChange(e) {
    const { name, value } = e.target;
    if (name.startsWith("owner.")) {
      const key = name.split(".")[1];
      setEditData((prev) => ({ ...prev, owner: { ...(prev?.owner ?? {}), [key]: value } }));
    } else {
      setEditData((prev) => ({ ...prev, [name]: value }));
    }
  }

  // UI: show loading / error
  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="page-content">
          <div className="container-fluid">
            <div className="card">
              <div className="card-body text-center py-5">Loading hostels...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          {/* Title */}
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Hostels</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item"><Link to="/admin/dashboard">stayway</Link></li>
                    <li className="breadcrumb-item active">Hostels-info</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="row">
              <div className="col-12">
                <div className="alert alert-warning">{error}</div>
              </div>
            </div>
          )}

          {/* Hostel Cards */}
          <div className="row">
            {safeHostels.length === 0 ? (
              <div className="col-12">
                <div className="alert alert-info">No hostels found.</div>
              </div>
            ) : (
              safeHostels.map((h, idx) => (
                <div key={h?.id ?? idx} className="col-lg-4 col-md-4 col-sm-12 mb-4">
                  <div className="card h-100 position-relative">
                    <div className="card-body d-flex flex-column" style={{ minHeight: 220 }}>
                      <div style={{ cursor: "pointer" }} onClick={() => openDetails(h)}>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <h5 className="fs-18 fw-semibold mb-1 text-truncate">{h?.name ?? "Unnamed"}</h5>
                            <p className="mb-0 text-muted fs-12">{h?.location ?? "-"}</p>
                          </div>
                          <div className="text-end">
                            <span className="badge bg-success-subtle text-success px-2 py-1 fw-semibold">
                              ₹ {h?.subscriptionAmount ?? 0}
                            </span>
                            <p className="mb-0 text-muted fs-12">/ month</p>
                          </div>
                        </div>

                        <p className="text-muted flex-grow-1">{h?.info ?? ""}</p>
                        <p className={`fw-semibold ${h?.active ? "text-success" : "text-danger"}`}>
                          {h?.active ? "Active" : "Inactive"}
                        </p>
                      </div>

                      <div className="mt-auto d-flex justify-content-between pt-2">
                        <Link to={`/admin/property/room/${h?.id}`} className="btn btn-sm btn-outline-primary">View Rooms</Link>

                        {h?.active ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => toggleStatus(h?.id, false)}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => toggleStatus(h?.id, true)}
                          >
                            Activate
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* Add card */}
            <div className="col-lg-4 col-md-4 col-sm-12 mb-4">
              <Link to="/admin/addhostels" className="text-decoration-none">
                <div
                  className="card h-100 d-flex justify-content-center align-items-center"
                  style={{ border: "2px dashed rgba(70, 206, 167, 1)" }}
                >
                  <div className="card-body text-center" style={{ cursor: "pointer" }}>
                    <h1 className="text-primary display-3" style={{ lineHeight: 0.7 }}>+</h1>
                    <h5 className="fw-semibold">Add Hostel</h5>
                    <p className="mb-0 text-muted fs-12">Create a new hostel</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Modal for View / Edit Details */}
          {showModal && selected && (
            <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
              <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title">{editMode ? "Edit Hostel" : `${selected?.name ?? "Details"}`}</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={closeDetails}></button>
                  </div>
                  <div className="modal-body">
                    <div className="row">
                      <div className="col-md-6">
                        <img src={editData?.image ?? ""} alt={editData?.name ?? ""} className="img-fluid rounded mb-3" />
                        {editMode && (
                          <input type="text" name="image" value={editData?.image ?? ""} className="form-control mt-2" onChange={handleChange} placeholder="Image URL" />
                        )}
                        {!editMode && (
                          <p className="mt-2"><strong>Subscribed On:</strong> {selected?.subscribedOn ?? "-"}</p>
                        )}
                        {editMode && (
                          <input type="date" name="subscribedOn" value={editData?.subscribedOn ?? ""} className="form-control mt-2" onChange={handleChange} />
                        )}
                      </div>

                      <div className="col-md-6">
                        {editMode ? (
                          <>
                            <input type="text" name="name" value={editData?.name ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="Hostel Name" />
                            <input type="text" name="location" value={editData?.location ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="Location" />
                            <input type="number" name="subscriptionAmount" value={editData?.subscriptionAmount ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="Subscription Amount" />
                            <textarea name="info" value={editData?.info ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="About Hostel" />
                            <h6>Owner Details</h6>
                            <input type="text" name="owner.name" value={editData?.owner?.name ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="Owner Name" />
                            <input type="text" name="owner.phone" value={editData?.owner?.phone ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="Owner Phone" />
                            <input type="email" name="owner.email" value={editData?.owner?.email ?? ""} className="form-control mb-2" onChange={handleChange} placeholder="Owner Email" />
                          </>
                        ) : (
                          <>
                            <h5>{selected?.name ?? "Unnamed"}</h5>
                            <p className="mb-1 text-muted">Location: {selected?.location ?? "-"}</p>
                            <p className="mb-1">Subscription: ₹ {selected?.subscriptionAmount ?? 0}</p>
                            <p className={`fw-semibold ${selected?.active ? "text-success" : "text-danger"}`}>{selected?.active ? "Active" : "Inactive"}</p>
                            <p>{selected?.info ?? ""}</p>
                            <h6>Owner Details</h6>
                            <p>Name: {selected?.owner?.name ?? "-"}</p>
                            <p>Phone: {selected?.owner?.phone ?? "-"}</p>
                            <p>Email: {selected?.owner?.email ?? "-"}</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer">
                    {editMode ? (
                      <>
                        <button type="button" className="btn btn-primary" onClick={saveChanges} disabled={saving}>
                          {saving ? "Saving..." : "Save"}
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={() => setEditMode(false)} disabled={saving}>Cancel</button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-outline-primary" onClick={() => setEditMode(true)}>Edit</button>
                    )}
                    <button type="button" className="btn btn-secondary" onClick={closeDetails}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          )}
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
  );
}
