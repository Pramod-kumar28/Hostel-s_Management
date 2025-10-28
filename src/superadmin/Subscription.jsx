import React, { useState } from "react";

// Initial subscription plans
const initialPlans = [
  {
    id: 1,
    name: "Basic Plan",
    price: 499,
    features: ["Room Allocation", "Meal Management", "View Notices"],
  },
  {
    id: 2,
    name: "Standard Plan",
    price: 999,
    features: [
      "Room Allocation",
      "Meal Management",
      "View Notices",
      "Attendance Tracking",
      "Visitor Records",
    ],
    popular: true,
  },
  {
    id: 3,
    name: "Premium Plan",
    price: 1499,
    features: [
      "Everything in Standard",
      "Online Payments",
      "Detailed Reports",
      "Priority Support",
    ],
  },
];

export default function SubscriptionPage() {
  const [plans, setPlans] = useState(initialPlans);

  // EDIT state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [newFeature, setNewFeature] = useState("");

  // Format INR
  const formatINR = (v) =>
    Number(v).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  const labelFor = (price) => `${formatINR(price)} / month`;

  // Open edit modal
  function openEdit(plan) {
    const copy = JSON.parse(JSON.stringify(plan));
    setEditPlan(copy);
    setEditPrice(copy.price);
    setNewFeature("");
    setIsEditOpen(true);
  }

  // Save edits
  function saveEdits() {
    if (!editPlan) return;

    const priceNum = Number(editPrice);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      alert("Please enter a valid positive amount.");
      return;
    }

    const cleanedFeatures = (editPlan.features || [])
      .map((f) => String(f).trim())
      .filter(Boolean);

    setPlans((prev) =>
      prev.map((p) =>
        p.id === editPlan.id
          ? { ...p, price: priceNum, features: cleanedFeatures }
          : p
      )
    );
    setIsEditOpen(false);
  }

  // Add feature
  function addFeature() {
    const f = newFeature.trim();
    if (!f) return;
    setEditPlan((prev) => ({
      ...prev,
      features: [...(prev.features || []), f],
    }));
    setNewFeature("");
  }

  // Remove feature
  function removeFeature(idx) {
    setEditPlan((prev) => {
      const copy = [...(prev.features || [])];
      copy.splice(idx, 1);
      return { ...prev, features: copy };
    });
  }

  return (
    <div className="page-wrapper subscription-container bg-light">
      <div className="page-content pt-3">
        <div className="container-fluid">
          <h1 className="subscription-title text-center text-primary fw-bold mb-4">
            Manage Subscription Plans
          </h1>

          {/* Subscription Grid */}
          <div
            className="subscription-grid d-grid gap-4"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}
          >
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`plan-card card border-0 shadow-lg rounded-4 h-100 ${
                  plan.popular ? "border-warning" : ""
                }`}
              >
                {plan.popular && (
                  <p className="tag text-center bg-warning fw-bold text-dark py-1 m-0">
                    ⭐ Most Popular
                  </p>
                )}
                <div className="card-body d-flex flex-column">
                  <h4 className="plan-name text-primary fw-bold">{plan.name}</h4>
                  <p className="plan-price text-success fw-semibold fs-5 mb-3">
                    {labelFor(plan.price)}
                  </p>
                  <ul className="plan-features flex-grow-1 mb-3">
                    {plan.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  {/* Only Edit button (no Subscribe) */}
                  <button
                    className="btn btn-primary w-100 rounded-pill shadow-sm"
                    onClick={() => openEdit(plan)}
                  >
                    Edit
                  </button>

                </div>
              </div>
            ))}
          </div>

          {/* Edit Modal */}
          {isEditOpen && editPlan && (
            <div
              className="modal-backdrop"
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1060,
              }}
              onClick={() => setIsEditOpen(false)}
            >
              <div
                className="card border-0 shadow-lg rounded-4"
                style={{ width: 560, maxWidth: "96%" }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="card-header bg-dark text-white d-flex justify-content-between rounded-top-4">
                  <h5 className="mb-0">Edit Plan — {editPlan.name}</h5>
                  <button
                    className="btn-close btn-close-white"
                    onClick={() => setIsEditOpen(false)}
                  />
                </div>

                <div className="card-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Amount (per month)</label>
                    <div className="input-group">
                      <span className="input-group-text">₹</span>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        placeholder="Enter amount"
                      />
                    </div>
                    <div className="form-text">
                      Current label: <b>{labelFor(editPrice || 0)}</b>
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">Features</label>
                    <div className="d-flex gap-2 mb-2">
                      <input
                        className="form-control"
                        placeholder="Add a feature and press +"
                        value={newFeature}
                        onChange={(e) => setNewFeature(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addFeature();
                          }
                        }}
                      />
                      <button className="btn btn-outline-primary" onClick={addFeature}>
                        +
                      </button>
                    </div>
                    <ul className="list-group">
                      {(editPlan.features || []).map((f, idx) => (
                        <li
                          key={`${f}-${idx}`}
                          className="list-group-item d-flex justify-content-between align-items-center"
                        >
                          <span>{f}</span>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeFeature(idx)}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="card-footer bg-light d-flex justify-content-end gap-2 rounded-bottom-4">
                  <button className="btn btn-light" onClick={() => setIsEditOpen(false)}>
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={saveEdits}>
                    Save Changes
                  </button>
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
    </div>
  );
}
