// src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Header from "../components/Header"; // ← NEW: reusable header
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

// Placeholder hero images – replace with your own later
const heroImages = [
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1974&q=80",
  "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1974&q=80",
  "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1974&q=80",
];

function Home() {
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
        setError("Failed to load items");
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
      {/* Reusable Header - now used on all pages */}
      <Header />

      {/* Main content - added pt-24 to prevent overlap with fixed header */}
      <div className="pt-24 bg-white min-h-screen font-sans relative">
        {/* Hero Section */}
        <section className="pt-8 md:pt-16 pb-16 bg-gray-50">
          <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 relative rounded-xl overflow-hidden shadow-2xl">
              <img
                src={heroImages[0]}
                alt="Fashion hero"
                className="w-full h-[500px] md:h-[700px] object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-end p-10">
                <div className="text-white max-w-xl">
                  <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
                    Shine Bright Like a Diamond
                  </h1>
                  <p className="text-xl md:text-2xl opacity-90">
                    Premium fashion & accessories curated for you
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="relative rounded-xl overflow-hidden shadow-xl">
                <img
                  src={heroImages[1]}
                  alt="Style"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent flex items-end p-6">
                  <h2 className="text-white text-3xl font-bold">
                    New Arrivals
                  </h2>
                </div>
              </div>
              <div className="bg-gray-900 text-white p-8 rounded-xl">
                <h2 className="text-3xl font-bold mb-3">Exclusive Deals</h2>
                <p className="text-lg opacity-90">
                  Up to 40% off selected items this week
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-wrap gap-3 justify-center overflow-x-auto pb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-3 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Section */}
        <section className="container mx-auto px-6 pb-20">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12">
            {selectedCategory === "All"
              ? "Featured Collection"
              : `${selectedCategory}`}
          </h2>

          {loading ? (
            <p className="text-center text-2xl text-gray-600">
              Loading items...
            </p>
          ) : error ? (
            <p className="text-center text-red-600 text-xl">{error}</p>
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
                  {/* Clickable Image with Zoom Overlay */}
                  <div
                    className="relative cursor-pointer"
                    onClick={() => openImageModal(product.image, product.name)}
                  >
                    {product.image ? (
                      <>
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                          <FaEye className="text-white text-4xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3
                      className="text-xl font-bold mb-2 line-clamp-2 cursor-pointer group-hover:text-indigo-600 transition-colors"
                      onClick={() =>
                        openImageModal(product.image, product.name)
                      }
                    >
                      {product.name}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {product.description || "Premium quality item"}
                    </p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold text-green-700">
                        $
                        {Number(product.price).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                      <span className="bg-indigo-100 text-indigo-800 px-4 py-1 rounded-full text-sm">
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
        </section>

        {/* Footer CTA */}
        <section className="bg-gray-900 text-white py-20 text-center">
          <div className="container mx-auto px-6">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Shine?
            </h2>
            <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto opacity-90">
              Discover premium clothing, car parts, accessories & more — curated
              for style and quality.
            </p>
            <a
              href="/shop"
              className="inline-block bg-indigo-600 text-white font-bold text-xl px-12 py-5 rounded-full hover:bg-indigo-700 transition transform hover:scale-105"
            >
              Shop Now
            </a>
          </div>
        </section>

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

export default Home;
