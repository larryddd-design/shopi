// src/pages/ProductDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header"; // Reusable header (cart, nav, Home link, etc.)
import { FaShoppingCart, FaArrowLeft } from "react-icons/fa";

const API_URL =
  process.env.REACT_APP_API_URL || "https://shop-mmen.onrender.com";

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        setError("Failed to load product details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const addToCart = () => {
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingIndex = cart.findIndex((item) => item._id === product._id);

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Product Not Found
          </h1>
          <p className="text-gray-600 mb-8">
            {error || "This product doesn't exist or has been removed."}
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            <FaArrowLeft className="mr-2" /> Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header />

      <div className="pt-24 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link
            to="/shop"
            className="inline-flex items-center text-indigo-600 hover:text-indigo-800 mb-8 font-medium text-lg transition"
          >
            <FaArrowLeft className="mr-2" /> Back to Shop
          </Link>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
              {/* Image Section */}
              <div className="bg-gray-100 p-8 flex items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-[500px] w-full object-contain rounded-lg shadow-md"
                  />
                ) : (
                  <div className="text-center text-gray-500 py-20">
                    <p className="text-6xl mb-4">🖼️</p>
                    <p className="text-xl">No image available</p>
                  </div>
                )}
              </div>

              {/* Details Section */}
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <span className="inline-block bg-indigo-100 text-indigo-800 px-4 py-1 rounded-full text-sm font-medium mb-4 w-fit">
                  {product.category}
                </span>

                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                  {product.name}
                </h1>

                <p className="text-3xl font-bold text-green-700 mb-6">
                  $
                  {Number(product.price).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>

                <div className="prose max-w-none mb-10 text-gray-700 text-lg leading-relaxed">
                  {product.description ||
                    "No detailed description available for this item."}
                </div>

                <button
                  onClick={addToCart}
                  className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white px-10 py-5 rounded-xl font-bold text-lg transition transform hover:scale-105 shadow-lg flex items-center justify-center gap-3"
                >
                  <FaShoppingCart className="text-xl" />
                  Add to Cart
                </button>

                <p className="text-sm text-gray-500 mt-6 text-center md:text-left">
                  Free shipping on orders over $50 • 7-day return policy
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductDetail;