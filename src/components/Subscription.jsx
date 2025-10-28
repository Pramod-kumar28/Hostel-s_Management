import React, { useState } from 'react';
import { FaCheck } from 'react-icons/fa';
import Navbar from "./Navbar";
import Footer from "./Footer";


const plans = [
  {
    id: 1,
    name: "Basic Plan",
    monthly: 499,
    yearly: 499 * 12,
    features: ["Room Allocation", "Meal Management", "View Notices"],
  },
  {
    id: 2,
    name: "Standard Plan",
    monthly: 999,
    yearly: 999 * 12,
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
    monthly: 1499,
    yearly: 1499 * 12,
    features: [
      "Everything in Standard",
      "Online Payments",
      "Detailed Reports",
      "Priority Support",
    ],
  },
];

export default function Subscription() {
  return (
    <div className="min-vh-100 bg-light text-dark d-flex flex-column">
      <main className="flex-grow-1">
        <SubscriptionPage />
      </main>
    </div>
  );
}

function SubscriptionPage() {
  const [billing, setBilling] = useState("monthly");
  const [selected, setSelected] = useState(null);

  const handleSubscribe = (plan) => {
    setSelected(plan.id);
    alert(`✅ You subscribed to ${plan.name} (${billing})`);
  };

  const toggleBilling = () => {
    setBilling((prev) => (prev === "monthly" ? "yearly" : "monthly"));
  };

  return (
    <>
      <Navbar />

      {/* Banner Section with background image */}
      <section
        className="d-flex flex-column align-items-center justify-content-center text-center"
        style={{
          height: "350px",
          backgroundImage:
            "url('https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&q=80&w=1920&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          color: "white",
          minHeight: "70vh",
        }}
      >
        <div>
          <h1 className="fw-bold">Choose Your Subscription</h1>
          <p className="lead mb-4">
            Simple, transparent pricing. Upgrade anytime.
          </p>

          {/* Monthly/Yearly Switch on Banner */}
          <div className="d-flex justify-content-center align-items-center gap-3">
            <span className={billing === "monthly" ? "fw-bold text-white" : "text-light"}>
              Monthly
            </span>
           <button
  onClick={toggleBilling}
  className="btn btn-sm btn-primary px-4"
>
  Switch
</button>

            <span className={billing === "yearly" ? "fw-bold text-white" : "text-light"}>
              Yearly <span className="text-dark ms-1">Save 10%</span>

            </span>
          </div>
        </div>
      </section>

      {/* Subscription Cards Section */}
      <section className="py-5 bg-light">
        <div className="d-flex justify-content-center">
          <div className="row g-4" style={{ maxWidth: "1200px", width: "100%" }}>
            {plans.map((plan) => {
              const price = billing === "monthly" ? plan.monthly : plan.yearly;
              const priceLabel =
                billing === "monthly"
                  ? `₹${price} / month`
                  : `₹${price.toLocaleString()} / year`;

              return (
                <div key={plan.id} className="col-12 col-md-6 col-lg-4 d-flex">
                  <div className="card h-100 plan-hover border-0 shadow-sm flex-fill">
                    {plan.popular && (
                      <div
                        className="bg-primary text-white small fw-bold py-1 text-center"
                        style={{
                          borderTopLeftRadius: "12px",
                          borderTopRightRadius: "12px",
                        }}
                      >
                        ⭐ Most Popular
                      </div>
                    )}

                    <div className="card-body d-flex flex-column">
                      <h4 className="fw-bold">{plan.name}</h4>
                      <p className="fs-5 fw-semibold text-primary">{priceLabel}</p>

                      <ul className="list-unstyled text-start flex-grow-1">
                        {plan.features.map((f, i) => (
                          <li key={i} className="mb-2">
                            <FaCheck className="text-success me-2" />
                            {f}
                          </li>
                        ))}
                      </ul>

                      <button
                        onClick={() => handleSubscribe(plan)}
                        className={`btn mt-auto ${
                          selected === plan.id
                            ? "btn-success"
                            : "btn-outline-primary"
                        }`}
                      >
                        {selected === plan.id ? "Subscribed" : "Subscribe"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hover styles */}
        <style>{`
          .plan-hover {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            border-radius: 12px;
          }
          .plan-hover:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 16px 40px rgba(0,0,0,0.12);
          }
        `}</style>
      </section>

      <Footer />
    </>
  );
}
