// src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../components/Header";
import { FaEye, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link } from "react-router-dom"; // ← Added this import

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
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

  // Auto-slide hero carousel every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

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

  const addToCart = (product, selectedVariant = null) => {
    let cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const cartItem = { ...product, quantity: 1 };
    if (selectedVariant) {
      cartItem.variant = selectedVariant; // Include size/color
    }

    const existingIndex = cart.findIndex(
      (item) =>
        item._id === product._id &&
        (!selectedVariant ||
          (item.variant?.size === selectedVariant.size &&
            item.variant?.color === selectedVariant.color)),
    );

    if (existingIndex !== -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push(cartItem);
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
      <Header />

      <div className="pt-24 bg-white min-h-screen font-sans relative">
        {/* Hero Carousel */}
        <section className="pt-8 md:pt-16 pb-16 bg-gray-50">
          <div className="container mx-auto px-6">
            <div className="relative rounded-xl overflow-hidden shadow-2xl">
              <div
                className="flex transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentHeroSlide * 100}%)` }}
              >
                {heroImages.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt={`Hero slide ${index + 1}`}
                    className="w-full min-w-full h-[500px] md:h-[700px] object-cover"
                  />
                ))}
              </div>

              {/* Overlay text */}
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

              {/* Arrows */}
              <button
                onClick={() =>
                  setCurrentHeroSlide(
                    (prev) =>
                      (prev - 1 + heroImages.length) % heroImages.length,
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-4 rounded-full hover:bg-black/70 transition"
              >
                <FaChevronLeft size={24} />
              </button>
              <button
                onClick={() =>
                  setCurrentHeroSlide((prev) => (prev + 1) % heroImages.length)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-4 rounded-full hover:bg-black/70 transition"
              >
                <FaChevronRight size={24} />
              </button>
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
                  {/* Multiple Images - Main + Thumbnails */}
                  <div className="relative">
                    {/* Main image (clickable for modal) */}
                    <div
                      className="relative cursor-pointer"
                      onClick={() =>
                        openImageModal(
                          product.images?.[0] || product.image,
                          product.name,
                        )
                      }
                    >
                      {product.images?.length > 0 || product.image ? (
                        <img
                          src={product.images?.[0] || product.image}
                          alt={product.name}
                          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500">
                          No image
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                        <FaEye className="text-white text-4xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>

                    {/* Thumbnails if multiple images */}
                    {product.images?.length > 1 && (
                      <div className="flex gap-2 p-2 bg-gray-50 overflow-x-auto">
                        {product.images.slice(0, 3).map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`${product.name} ${idx + 1}`}
                            className="w-16 h-16 object-cover rounded cursor-pointer hover:opacity-80 transition"
                            onClick={() => openImageModal(img, product.name)}
                          />
                        ))}
                        {product.images.length > 3 && (
                          <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-600">
                            +{product.images.length - 3}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3
                      className="text-xl font-bold mb-2 line-clamp-2 cursor-pointer group-hover:text-indigo-600 transition-colors"
                      onClick={() =>
                        openImageModal(
                          product.images?.[0] || product.image,
                          product.name,
                        )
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

                    {/* Size/Color Selector for Clothing */}
                    {product.category === "Clothing" &&
                      product.variants?.length > 0 && (
                        <div className="mb-4">
                          <select
                            onChange={(e) => {
                              const idx = parseInt(e.target.value);
                              if (idx >= 0) {
                                const variant = product.variants[idx];
                                addToCart(product, variant);
                              }
                            }}
                            className="w-full p-3 border rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                          >
                            <option value="-1">Select Size & Color</option>
                            {product.variants.map((v, idx) => (
                              <option key={idx} value={idx}>
                                {v.size} - {v.color} ({v.stock} in stock)
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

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
            <Link
              to="/shop"
              className="inline-block bg-indigo-600 text-white font-bold text-xl px-12 py-5 rounded-full hover:bg-indigo-700 transition transform hover:scale-105"
            >
              Shop Now
            </Link>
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
