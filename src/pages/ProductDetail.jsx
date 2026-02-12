
// src/pages/ProductDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import {
  FaShoppingCart,
  FaArrowLeft,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

const API_URL = process.env.REACT_APP_API_URL || "https://shop-mmen.onrender.com";

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(-1); // -1 = no selection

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

  // Auto-slide images every 5 seconds if multiple
  useEffect(() => {
    if (!product?.images?.length || product.images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [product]);

  const addToCart = () => {
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const cartItem = { ...product, quantity: 1 };

    // If variant selected, include it
    if (selectedVariantIndex >= 0 && product.variants?.[selectedVariantIndex]) {
      cartItem.variant = product.variants[selectedVariantIndex];
    }

    const existingIndex = cart.findIndex(
      (item) =>
        item._id === product._id &&
        (!cartItem.variant ||
          (item.variant?.size === cartItem.variant.size &&
           item.variant?.color === cartItem.variant.color))
    );

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push(cartItem);
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${product.name} added to cart!`);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % (product?.images?.length || 1));
  };

  const prevImage = () => {
    setCurrentImageIndex(
      (prev) =>
        (prev - 1 + (product?.images?.length || 1)) %
        (product?.images?.length || 1)
    );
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

  const mainImage = product.images?.[currentImageIndex] || product.image;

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
              {/* Image Section - Carousel + Thumbnails */}
              <div className="bg-gray-100 relative">
                <div className="relative h-[400px] md:h-[600px] flex items-center justify-center">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain rounded-lg shadow-md transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="text-center text-gray-500 py-20">
                      <p className="text-6xl mb-4">🖼️</p>
                      <p className="text-xl">No image available</p>
                    </div>
                  )}

                  {/* Carousel Arrows - only if multiple images */}
                  {product.images?.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition z-10"
                      >
                        <FaChevronLeft size={24} />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition z-10"
                      >
                        <FaChevronRight size={24} />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails - show all images */}
                {product.images?.length > 0 && (
                  <div className="flex gap-3 p-4 bg-gray-50 overflow-x-auto justify-center">
                    {product.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`flex-shrink-0 w-20 h-20 border-2 rounded-lg overflow-hidden transition ${
                          currentImageIndex === idx
                            ? "border-indigo-600 scale-105 shadow-md"
                            : "border-gray-300 hover:border-indigo-400"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${product.name} thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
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

                {/* Variant Selector - only for Clothing */}
                {product.category === "Clothing" &&
                  product.variants?.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-xl font-bold mb-3 text-gray-900">
                        Choose Size & Color
                      </h3>
                      <select
                        value={selectedVariantIndex}
                        onChange={(e) =>
                          setSelectedVariantIndex(parseInt(e.target.value))
                        }
                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-lg"
                      >
                        <option value="-1">Select Variant</option>
                        {product.variants.map((v, idx) => (
                          <option key={idx} value={idx}>
                            {v.size} - {v.color} ({v.stock} in stock)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                {/* Add to Cart Button */}
                <button
                  onClick={addToCart}
                  disabled={
                    product.category === "Clothing" &&
                    product.variants?.length > 0 &&
                    selectedVariantIndex === -1
                  }
                  className={`w-full md:w-auto bg-green-600 hover:bg-green-700 text-white px-10 py-5 rounded-xl font-bold text-lg transition transform hover:scale-105 shadow-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
                >
                  <FaShoppingCart className="text-xl" />
                  {product.category === "Clothing" &&
                  product.variants?.length > 0 &&
                  selectedVariantIndex === -1
                    ? "Select Variant First"
                    : "Add to Cart"}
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