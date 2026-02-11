// src/pages/About.jsx
import React from "react";
import Header from "../components/Header"; // Reusable header with navigation, cart, etc.

function About() {
  return (
    <>
      <Header />

      <div className="pt-24 bg-gray-50 min-h-screen">
        <div className="container mx-auto px-6 py-20 max-w-5xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-8 text-gray-900">
            About Us
          </h1>

          <p className="text-center text-xl md:text-2xl text-gray-600 mb-16 max-w-3xl mx-auto leading-relaxed">
            We’re more than just a store — we’re your trusted source for premium
            clothing, authentic car parts, stylish accessories, and more.
          </p>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left - Story / Mission */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Our Story
                </h2>
                <p className="text-lg text-gray-700 leading-relaxed">
                  Founded in Lagos, Acme was born out of a passion for quality
                  and style. We noticed a gap in the market for authentic,
                  well-curated products that people could trust — so we decided
                  to fill it.
                </p>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Our Promise
                </h2>
                <p className="text-lg text-gray-700 leading-relaxed">
                  Every item we offer is carefully selected for quality,
                  authenticity, and value. We ship nationwide with care, and
                  stand behind everything we sell with a simple return policy.
                </p>
              </div>
            </div>

            {/* Right - Values / Highlights */}
            <div className="space-y-8 bg-white p-10 rounded-2xl shadow-lg border border-gray-100">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
                What We Stand For
              </h2>

              <ul className="space-y-6 text-lg text-gray-700">
                <li className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                    1
                  </div>
                  <p>
                    <strong>Authenticity</strong> — 100% genuine products
                    sourced responsibly.
                  </p>
                </li>
                <li className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                    2
                  </div>
                  <p>
                    <strong>Fast & Reliable</strong> — Delivery across Nigeria
                    in 3–5 business days.
                  </p>
                </li>
                <li className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                    3
                  </div>
                  <p>
                    <strong>Customer First</strong> — Support when you need it,
                    returns when you don’t love it.
                  </p>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-20 text-center">
            <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Thank you for choosing Acme. We’re excited to be part of your
              style and journey.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default About;
