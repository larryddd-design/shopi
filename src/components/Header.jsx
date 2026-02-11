// src/components/Header.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaSearch,
  FaShoppingCart,
  FaInstagram,
  FaTwitter,
  FaFacebook,
  FaBars,
  FaTimes,
} from "react-icons/fa";
// import MiniCart from "./MiniCart"; // uncomment when ready

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  // const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(count);
    };

    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    return () => window.removeEventListener("storage", updateCartCount);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-3xl font-bold tracking-tight">
            <span className="text-black">Shopify</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-10 text-lg font-medium">
            <Link to="/" className="hover:text-gray-700 transition">
              Home
            </Link>
            <Link to="/shop" className="hover:text-gray-700 transition">
              Shop
            </Link>
            <Link to="/about" className="hover:text-gray-700 transition">
              About
            </Link>
            <Link to="/services" className="hover:text-gray-700 transition">
              Services
            </Link>
            <Link to="/contact" className="hover:text-gray-700 transition">
              Contact
            </Link>
          </nav>

          {/* Icons + Hamburger */}
          <div className="flex items-center space-x-6">
            <div className="hidden md:flex space-x-5 text-xl">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-700"
              >
                <FaInstagram />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-700"
              >
                <FaTwitter />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-700"
              >
                <FaFacebook />
              </a>
            </div>

            <button className="text-xl hover:text-gray-700">
              <FaSearch />
            </button>

            {/* Cart Icon */}
            <div className="relative">
              <Link
                to="/cart"
                className="text-xl hover:text-gray-700 relative cursor-pointer"
                // onMouseEnter={() => setIsMiniCartOpen(true)}
                // onMouseLeave={() => setIsMiniCartOpen(false)}
              >
                <FaShoppingCart />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full px-2 py-0.5 min-w-[18px] text-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Uncomment when MiniCart.jsx is ready */}
              {/* <MiniCart isOpen={isMiniCartOpen} onClose={() => setIsMiniCartOpen(false)} /> */}
            </div>

            {/* Hamburger */}
            <button
              className="md:hidden text-2xl hover:text-gray-700"
              onClick={toggleMenu}
            >
              <FaBars />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden"
          onClick={toggleMenu}
        >
          <div
            className="absolute top-0 right-0 h-full w-72 bg-white shadow-2xl transform transition-transform duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 flex justify-between items-center border-b">
              <h2 className="text-2xl font-bold">Menu</h2>
              <button onClick={toggleMenu} className="text-3xl">
                <FaTimes />
              </button>
            </div>
            <nav className="flex flex-col p-6 space-y-6 text-lg font-medium">
              <Link
                to="/"
                className="hover:text-indigo-600"
                onClick={toggleMenu}
              >
                Home
              </Link>
              <Link
                to="/shop"
                className="hover:text-indigo-600"
                onClick={toggleMenu}
              >
                Shop
              </Link>
              <Link
                to="/about"
                className="hover:text-indigo-600"
                onClick={toggleMenu}
              >
                About
              </Link>
              <Link
                to="/services"
                className="hover:text-indigo-600"
                onClick={toggleMenu}
              >
                Services
              </Link>
              <Link
                to="/contact"
                className="hover:text-indigo-600"
                onClick={toggleMenu}
              >
                Contact
              </Link>
              <div className="flex space-x-8 pt-6 border-t">
                <FaInstagram className="text-2xl hover:text-indigo-600 cursor-pointer" />
                <FaTwitter className="text-2xl hover:text-indigo-600 cursor-pointer" />
                <FaFacebook className="text-2xl hover:text-indigo-600 cursor-pointer" />
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;
