// src/pages/Checkout.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header"; // Reusable header with nav, cart, etc.

const API_URL =
  process.env.REACT_APP_API_URL || "https://shop-mmen.onrender.com";

const paymentMethods = [
  {
    id: "paypal",
    name: "PayPal",
    placeholder: "Send payment to: yourpaypal@email.com",
  },
  {
    id: "venmo",
    name: "Venmo",
    placeholder: "Send to Venmo: @your-venmo-username",
  },
  {
    id: "cashapp",
    name: "Cash App",
    placeholder: "Send to Cash App: $yourcashapp",
  },
  {
    id: "applepay",
    name: "Apple Pay",
    placeholder: "Use Apple Pay on your device (contact for details)",
  },
];

function Checkout() {
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Nigeria",
    method: "",
    proof: null,
    proofPreview: "",
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(storedCart);
  }, []);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        proof: file,
        proofPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatus("Processing your order...");

    // Validation
    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.addressLine1.trim() ||
      !formData.city.trim() ||
      !formData.state.trim() ||
      !formData.postalCode.trim() ||
      !formData.country.trim() ||
      !formData.method ||
      !formData.proof
    ) {
      setError("Please complete all required fields and upload payment proof");
      setStatus("");
      return;
    }

    const address = [
      formData.addressLine1,
      formData.addressLine2 || "",
      `${formData.city}, ${formData.state} ${formData.postalCode}`,
      formData.country,
    ]
      .filter(Boolean)
      .join(", ");

    const data = new FormData();
    data.append("name", formData.fullName.trim());
    data.append("email", formData.email.trim());
    data.append("phone", formData.phone.trim());
    data.append("address", address);
    data.append("method", formData.method);
    data.append("items", JSON.stringify(cart));
    data.append("total", total);
    data.append("proof", formData.proof);

    try {
      await axios.post(`${API_URL}/api/orders`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setStatus(
        "Order placed successfully! We'll review your payment proof soon.",
      );
      localStorage.removeItem("cart");
      setCart([]);

      // Auto-redirect to home after 4 seconds
      setTimeout(() => {
        navigate("/");
      }, 4000);
    } catch (err) {
      console.error("Checkout error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to submit order. Please try again.",
      );
      setStatus("");
    }
  };

  return (
    <>
      <Header />

      <div className="pt-24 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 text-center mb-12">
            Secure Checkout
          </h1>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
            {/* Order Summary */}
            <div className="p-6 md:p-8 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item._id}
                    className="flex justify-between items-center py-3 border-b last:border-b-0"
                  >
                    <div className="flex items-center space-x-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      )}
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          Qty: {item.quantity} × $
                          {Number(item.price).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}

                <div className="flex justify-between items-center pt-6 text-xl font-bold">
                  <span>Total</span>
                  <span className="text-indigo-700">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Contact Information */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Full Name *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      required
                    />
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Email Address *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      required
                    />
                    <input
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Phone Number *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition md:col-span-2"
                      required
                    />
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Shipping Address
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input
                      name="addressLine1"
                      value={formData.addressLine1}
                      onChange={handleChange}
                      placeholder="Address Line 1 *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition md:col-span-2"
                      required
                    />
                    <input
                      name="addressLine2"
                      value={formData.addressLine2}
                      onChange={handleChange}
                      placeholder="Address Line 2 (optional)"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition md:col-span-2"
                    />
                    <input
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="City *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      required
                    />
                    <input
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="State / Province *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      required
                    />
                    <input
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="Postal / ZIP Code *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                      required
                    />
                    <input
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Country *"
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition md:col-span-2"
                      required
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Payment Method
                  </h3>
                  <div className="space-y-4">
                    {paymentMethods.map((m) => (
                      <label
                        key={m.id}
                        className={`block p-5 border rounded-xl cursor-pointer transition-all ${
                          formData.method === m.id
                            ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200"
                            : "border-gray-300 hover:border-indigo-300 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-start">
                          <input
                            type="radio"
                            name="method"
                            value={m.id}
                            checked={formData.method === m.id}
                            onChange={handleChange}
                            className="mt-1.5 mr-4"
                            required
                          />
                          <div>
                            <div className="font-medium text-gray-900">
                              {m.name}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">
                              {m.placeholder}
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Payment Proof Upload */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Upload Payment Proof
                  </h3>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="proof-upload"
                      required
                    />
                    <label
                      htmlFor="proof-upload"
                      className="cursor-pointer block"
                    >
                      <div className="text-indigo-600 font-medium text-lg mb-2">
                        Click or drag to upload proof (image)
                      </div>
                      <p className="text-sm text-gray-500">
                        JPG, PNG • Max 5MB recommended
                      </p>
                    </label>
                  </div>

                  {formData.proofPreview && (
                    <div className="mt-6 text-center">
                      <p className="text-sm font-medium text-gray-700 mb-3">
                        Proof Preview:
                      </p>
                      <img
                        src={formData.proofPreview}
                        alt="Payment proof preview"
                        className="max-h-64 mx-auto rounded-lg border border-gray-200 shadow-sm object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={
                    status.includes("success") || status === "Processing..."
                  }
                  className={`w-full py-5 rounded-xl font-bold text-lg transition-all mt-8 ${
                    status.includes("success")
                      ? "bg-green-600 text-white cursor-default"
                      : status === "Processing..."
                        ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  }`}
                >
                  {status === "Processing..."
                    ? "Processing..."
                    : status.includes("success")
                      ? "Order Placed Successfully!"
                      : "Complete Order & Submit Proof"}
                </button>

                {status && !status.includes("success") && (
                  <p className="mt-6 text-center text-lg font-medium text-gray-700">
                    {status}
                  </p>
                )}
                {status.includes("success") && (
                  <p className="mt-6 text-center text-xl font-bold text-green-600">
                    {status}
                  </p>
                )}
                {error && (
                  <p className="mt-6 text-center text-red-600 font-medium">
                    {error}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Checkout;
