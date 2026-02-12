// src/pages/Cart.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import { FaTrash, FaArrowLeft } from "react-icons/fa";

function Cart() {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(storedCart);
  }, []);

  const updateQuantity = (id, newQty) => {
    if (newQty < 1) return;

    const newCart = cart.map((item) =>
      item._id === id ? { ...item, quantity: newQty } : item,
    );
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));

    // Sync header cart count across tabs
    window.dispatchEvent(new Event("storage"));
  };

  const removeItem = (id) => {
    if (!window.confirm("Remove this item from cart?")) return;

    const newCart = cart.filter((item) => item._id !== id);
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));

    window.dispatchEvent(new Event("storage"));
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <>
      <Header />

      <div className="pt-24 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Title & Back Link */}
          <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              Your Cart {cart.length > 0 && `(${cart.length})`}
            </h1>
            <Link
              to="/shop"
              className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-2 text-lg"
            >
              <FaArrowLeft className="text-sm" /> Continue Shopping
            </Link>
          </div>

          {cart.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">
                Your cart is empty
              </h2>
              <p className="text-lg text-gray-600 mb-10">
                Looks like you haven't added anything yet.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold hover:bg-indigo-700 transition transform hover:scale-105 shadow-md"
              >
                <FaArrowLeft className="mr-2" /> Start Shopping
              </Link>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 mb-10">
                {cart.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 border-b last:border-b-0 hover:bg-gray-50 transition"
                  >
                    {/* Image + Info */}
                    <div className="flex items-start space-x-6 flex-1 w-full sm:w-auto mb-4 sm:mb-0">
                      {/* Updated image logic: prefer images[0], fallback to image */}
                      {item.images?.[0] || item.image ? (
                        <img
                          src={item.images?.[0] || item.image}
                          alt={item.name}
                          className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-lg border border-gray-200 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 flex-shrink-0">
                          No image
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {item.category}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Unit price: ${Number(item.price).toFixed(2)}
                        </p>
                        {item.variant && (
                          <p className="text-xs text-gray-500 mt-1">
                            {item.variant.size} - {item.variant.color}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quantity + Subtotal + Remove */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-medium text-lg">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right min-w-[100px]">
                        <p className="text-lg font-bold text-gray-900">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>

                      <button
                        onClick={() => removeItem(item._id)}
                        className="text-red-600 hover:text-red-800 transition p-2 rounded-full hover:bg-red-50"
                        title="Remove item"
                      >
                        <FaTrash className="text-lg" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary & Checkout */}
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                  <div className="text-2xl md:text-3xl font-bold text-gray-900">
                    Subtotal: ${subtotal.toFixed(2)}
                  </div>
                  <Link
                    to="/checkout"
                    className="w-full sm:w-auto bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition transform hover:scale-105 shadow-md text-center"
                  >
                    Proceed to Checkout
                  </Link>
                </div>
                <p className="text-center sm:text-right mt-4 text-sm text-gray-500">
                  Shipping & taxes calculated at checkout
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Cart;
