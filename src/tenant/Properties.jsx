import React, { useState } from "react";

export default function SuperAdminHostels() {
  const currentYear = new Date().getFullYear();

  // Sample data for hostels with status field
  const [hostels, setHostels] = useState([
    {
      id: 1,
      name: "Sunrise Hostel",
      image: "assets/images/products/01.png",
      subscriptionAmount: 2499,
      subscribedOn: "2024-09-15",
      location: "MG Road, Kadapa, Andhra Pradesh",
      info: "A clean, secure hostel with Wi-Fi, mess facilities and 24/7 security.",
      owner: { name: "Ravi Kumar", phone: "+91 99033 9073", email: "ravi@gmail.com" },
      active: true, // ✅ track status
    },
    {
      id: 2,
      name: "Green Oaks Hostel",
      image: "assets/images/hostels/hostel-2.jpg",
      subscriptionAmount: 1999,
      subscribedOn: "2024-07-01",
      location: "Near Bus Stand, Kadapa",
      info: "Affordable rooms with attached bathrooms and laundry service.",
      owner: { name: "Sangeeta Reddy", phone: "+91 98765 43210", email: "sangeeta@gmail.com" },
      active: false,
    },
    {
      id: 3,
      name: "Student Nest",
      image: "assets/images/hostels/hostel-3.jpg",
      subscriptionAmount: 2999,
      subscribedOn: "2024-08-05",
      location: "College Road, Kadapa",
      info: "Close to major colleges, study rooms and weekly housekeeping.",
      owner: { name: "Manoj", phone: "+91 91234 56789", email: "manoj@gmail.com" },
      active: true,
    },
  ]);

  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);

  function openDetails(hostel) {
    setSelected(hostel);
    setShowModal(true);
  }

  function closeDetails() {
    setShowModal(false);
    setSelected(null);
  }

  // ✅ Toggle hostel status
  function toggleStatus(id, status) {
    setHostels((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, active: status } : h
      )
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-content">
        <div className="container-fluid">
          <div className="row">
            <div className="col-sm-12">
              <div className="page-title-box d-md-flex justify-content-md-between align-items-center">
                <h4 className="page-title">Hostels</h4>
                <div>
                  <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item"><a href="#">Properties</a></li>
                    <li className="breadcrumb-item active">Hostels</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          <div className="row justify-content-center">
            {hostels.map((h) => (
              <div key={h.id} className="col-md-6 col-lg-4 mb-4">
                <div className="card h-100">
                  <div className="card-body d-flex flex-column">
                    <img src={h.image} alt={h.name} className="img-fluid rounded mb-3" style={{ objectFit: 'cover', height: 180 }} />

                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h5 className="fs-18 fw-semibold mb-1 text-truncate" title={h.name}>{h.name}</h5>
                        <p className="mb-0 text-muted fs-12">{h.location}</p>
                      </div>
                      <div className="text-end">
                        <span className="badge bg-success-subtle text-success px-2 py-1 fw-semibold">₹ {h.subscriptionAmount}</span>
                        <p className="mb-0 text-muted fs-12">/ month</p>
                      </div>
                    </div>

                    <p className="text-muted flex-grow-1">{h.info}</p>

                    {/* ✅ Status Indicator */}
                    <p className={`fw-semibold ${h.active ? "text-success" : "text-danger"}`}>
                      {h.active ? "Active" : "Inactive"}
                    </p>

                    <div className="mt-3 d-flex justify-content-between">
                      <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => openDetails(h)}>View details</button>
                      <div>
                        <button
                          type="button"
                          className="btn btn-sm btn-success me-2"
                          disabled={h.active}
                          onClick={() => toggleStatus(h.id, true)}
                        >
                          Activate
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          disabled={!h.active}
                          onClick={() => toggleStatus(h.id, false)}
                        >
                          Deactivate
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Modal (Bootstrap 5) */}
        {showModal && selected && (
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{selected.name} — Details</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={closeDetails}></button>
                </div>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <img src={selected.image} alt={selected.name} className="img-fluid rounded mb-3" />
                    </div>
                    <div className="col-md-6">
                      <h5 className="mb-1">{selected.name}</h5>
                      <p className="mb-1 text-muted">Subscribed on: <strong>{selected.subscribedOn}</strong></p>
                      <p className="mb-2">Subscription amount: <strong>₹ {selected.subscriptionAmount}</strong></p>

                      <h6 className="mt-3">Location</h6>
                      <p className="text-muted">{selected.location}</p>

                      <h6 className="mt-3">About</h6>
                      <p className="text-muted">{selected.info}</p>

                      <h6 className="mt-3">Owner</h6>
                      <p className="mb-0"><strong>{selected.owner.name}</strong></p>
                      <p className="mb-0 text-muted">Phone: {selected.owner.phone}</p>
                      <p className="mb-0 text-muted">Email: {selected.owner.email}</p>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeDetails}>Close</button>
                  <button type="button" className="btn btn-primary">Edit Hostel</button>
                </div>
              </div>
            </div>
          </div>
        )}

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
