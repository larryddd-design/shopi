// src/pages/Services.jsx
import React from "react";
import Header from "../components/Header"; // Reusable header with nav, cart, etc.

function Services() {
  return (
    <>
      <Header />

      <div className="pt-24 bg-gray-50 min-h-screen">
        <div className="container mx-auto px-6 py-20">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-6 text-gray-900">
            Our Services
          </h1>

          <p className="text-center text-xl text-gray-600 mb-16 max-w-3xl mx-auto">
            We’re committed to providing you with the best shopping experience —
            from fast delivery to top-quality products and dedicated support.
          </p>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            <div className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100">
              <div className="w-16 h-16 mx-auto mb-6 bg-indigo-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-3xl font-bold mb-4 text-center text-gray-900">
                Fast Shipping
              </h3>
              <p className="text-gray-600 text-center text-lg">
                Reliable delivery across Nigeria within 3–5 business days. Track
                your order every step of the way.
              </p>
            </div>

            <div className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100">
              <div className="w-16 h-16 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-3xl font-bold mb-4 text-center text-gray-900">
                Quality Guarantee
              </h3>
              <p className="text-gray-600 text-center text-lg">
                100% authentic products. Full refund or exchange within 7 days
                if you're not completely satisfied.
              </p>
            </div>

            <div className="p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100">
              <div className="w-16 h-16 mx-auto mb-6 bg-blue-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <h3 className="text-3xl font-bold mb-4 text-center text-gray-900">
                Customer Support
              </h3>
              <p className="text-gray-600 text-center text-lg">
                Reach us anytime via our contact form or WhatsApp. We respond
                within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Services;
