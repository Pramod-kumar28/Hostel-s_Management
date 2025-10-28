import React, { useState } from "react";
import axiosClient from "../Utils/axiosClient"; // axios client with token refresh

// Subscription plans
const plans = [
  {
    id: 1,
    name: "Basic Plan",
    price: 499,
    label: "₹499 / month",
    features: ["Room Allocation", "Meal Management", "View Notices"],
  },
  {
    id: 2,
    name: "Standard Plan",
    price: 999,
    label: "₹999 / month",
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
    label: "₹1499 / month",
    features: [
      "Everything in Standard",
      "Online Payments",
      "Detailed Reports",
      "Priority Support",
    ],
  },
];

export default function SubscriptionPage() {
  const [selected, setSelected] = useState(null);
  const [isPayOpen, setIsPayOpen] = useState(false);

  // Format INR
  const formatINR = (v) =>
    Number(v).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  // Open modal
  function openPayment(plan) {
    setSelected(plan);
    setIsPayOpen(true);
  }

  // ✅ Save subscription to backend using your URL
  async function saveSubscription(plan, paymentId) {
    try {
      const res = await axiosClient.post(
        "http://localhost:8000/api/v1/subscriptions",
        {
          plan_id: plan.id,
          plan_name: plan.name,
          price: plan.price,
          payment_id: paymentId,
          status: "active",
        }
      );

      console.info("✅ Subscription saved:", res.data);
    } catch (err) {
      console.error("❌ Failed to save subscription:", err);
      alert("Failed to save subscription. Please try again.");
    }
  }

  // Razorpay handler
  function handleRazorpayPayment() {
    if (!selected) return;

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      const options = {
        key: "rzp_test_jUuqoNowtoLjk6", // replace with your Razorpay test key
        amount: selected.price * 100, // in paise
        currency: "INR",
        name: "Levitica Subscriptions",
        description: selected.name,
        handler: function (response) {
          alert(
            `✅ Payment Successful\nPlan: ${selected.name}\nPayment ID: ${response.razorpay_payment_id}`
          );
          setIsPayOpen(false);

          // ✅ Save active plan locally
          localStorage.setItem(
            "activePlan",
            JSON.stringify({ ...selected, status: "active" })
          );

          // ✅ Save subscription to backend
          saveSubscription(selected, response.razorpay_payment_id);
        },
        prefill: {
          name: "Demo User",
          email: "demo@example.com",
          contact: "9999999999",
        },
        theme: { color: "#0d6efd" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    };

    script.onerror = () => alert("Failed to load Razorpay SDK");
  }

  return (
    <div className="page-wrapper subscription-container bg-light">
      <div className="page-content pt-3">
        <div className="container-fluid">
          <h1 className="subscription-title text-center text-primary fw-bold mb-4">
            Choose Your Subscription
          </h1>

          {/* Subscription Grid */}
          <div
            className="subscription-grid d-grid gap-4"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            }}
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
                    {plan.label}
                  </p>
                  <ul className="plan-features flex-grow-1 mb-3">
                    {plan.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <button
                    className="subscribe-btn btn btn-primary w-100 rounded-pill shadow-sm"
                    onClick={() => openPayment(plan)}
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Modal */}
          {isPayOpen && selected && (
            <div
              className="modal-backdrop"
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1050,
              }}
              onClick={() => setIsPayOpen(false)}
            >
              <div
                className="card border-0 shadow-lg rounded-4"
                style={{ width: 480, maxWidth: "95%" }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="card-header bg-primary text-white d-flex justify-content-between rounded-top-4">
                  <h5 className="mb-0">Confirm Subscription</h5>
                  <button
                    className="btn-close btn-close-white"
                    onClick={() => setIsPayOpen(false)}
                  />
                </div>
                <div className="card-body bg-light-subtle">
                  <p className="mb-3">
                    You have selected{" "}
                    <b className="text-primary">{selected.name}</b> for{" "}
                    <b className="text-success">{selected.label}</b>.
                  </p>
                  <div className="text-end">
                    <button
                      className="btn btn-light me-2"
                      onClick={() => setIsPayOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-success shadow-sm"
                      onClick={handleRazorpayPayment}
                    >
                      Pay with Razorpay
                    </button>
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
    </div>
  );
}
