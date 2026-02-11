// src/pages/Shop.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header"; // Reusable header with cart, mini-cart, Home link
import { FaEye } from "react-icons/fa";

const API_URL =
  process.env.REACT_APP_API_URL || "https://shop-mmen.onrender.com";

const categories = [
  "All",
  "Clothing",
  "Car Parts",
  "Electronics",
  "Accessories",
  "Other",
];

function Shop() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalImage, setModalImage] = useState(null);
  const [modalTitle, setModalTitle] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/products`);
        setProducts(res.data);
        setFilteredProducts(res.data);
      } catch (err) {
        setError("Failed to load shop items");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectedCategory === "All") {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(
        products.filter((p) => p.category === selectedCategory),
      );
    }
  }, [selectedCategory, products]);

  const addToCart = (product) => {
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

  const openImageModal = (imageSrc, title) => {
    if (imageSrc) {
      setModalImage(imageSrc);
      setModalTitle(title || "Product Image");
    }
  };

  const closeModal = () => {
    setModalImage(null);
    setModalTitle("");
  };

  return (
    <>
      {/* Reusable Header - now consistent across all pages */}
      <Header />

      {/* Main content - pt-24 prevents overlap with fixed header */}
      <div className="pt-24 bg-white min-h-screen">
        <div className="container mx-auto px-6 py-12">
          <h1 className="text-5xl font-bold text-center mb-12">
            Shop Our Collection
          </h1>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-3 justify-center mb-12 overflow-x-auto pb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-3 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {loading ? (
            <p className="text-center text-2xl">Loading...</p>
          ) : error ? (
            <p className="text-red-600 text-center">{error}</p>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-3xl text-gray-700 mb-6">
                No items found in this category yet
              </p>
              <p className="text-gray-600">
                Check back soon or browse other categories
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 group"
                >
                  {/* Clickable Image */}
                  <div
                    className="relative cursor-pointer"
                    onClick={() => openImageModal(product.image, product.name)}
                  >
                    {product.image ? (
                      <>
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                          <FaEye className="text-white text-5xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-80 bg-gray-200 flex items-center justify-center text-gray-500 text-xl">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3
                      className="text-2xl font-bold mb-2 cursor-pointer group-hover:text-indigo-600 transition-colors"
                      onClick={() =>
                        openImageModal(product.image, product.name)
                      }
                    >
                      {product.name}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {product.description || "Premium item"}
                    </p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold text-green-700">
                        $
                        {Number(product.price).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                      <span className="text-sm bg-indigo-100 px-4 py-2 rounded-full">
                        {product.category}
                      </span>
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={() => addToCart(product)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg transition font-medium flex items-center justify-center"
                      >
                        Add to Cart 🛒
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Image Modal */}
        {modalImage && (
          <div
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <div
              className="relative max-w-5xl w-full max-h-[90vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 text-white text-4xl bg-black/60 rounded-full w-14 h-14 flex items-center justify-center hover:bg-black/80 transition"
                onClick={closeModal}
              >
                ✕
              </button>
              <img
                src={modalImage}
                alt={modalTitle}
                className="w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
              />
              <p className="text-white text-center mt-4 text-xl font-medium">
                {modalTitle}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Shop;
