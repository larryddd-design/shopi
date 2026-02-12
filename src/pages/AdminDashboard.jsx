// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaBoxOpen,
  FaEnvelope,
  FaUpload,
  FaTrash,
  FaEdit,
  FaSignOutAlt,
  FaSpinner,
  FaEye,
  FaDownload,
  FaChartBar,
  FaPlus,
  FaMinus,
  FaCog,
  FaTimes,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";

const API_URL =
  process.env.REACT_APP_API_URL || "https://shop-mmen.onrender.com";

const ORDER_STATUSES = ["Pending", "Paid", "Shipped", "Completed", "Cancelled"];

function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Clothing",
    images: [],
    imagePreviews: [],
    variants: [],
  });
  const [selectedProof, setSelectedProof] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Settings
  const [settingsForm, setSettingsForm] = useState({
    email: "",
    password: "",
  });
  const [settingsMsg, setSettingsMsg] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) throw new Error("No authentication token");

      const [prodRes, msgRes, orderRes] = await Promise.all([
        axios.get(`${API_URL}/api/products`),
        axios.get(`${API_URL}/api/messages`, {
          headers: { "x-auth-token": token },
        }),
        axios.get(`${API_URL}/api/orders`, {
          headers: { "x-auth-token": token },
        }),
      ]);

      setProducts(prodRes.data || []);
      setMessages(msgRes.data || []);
      setOrders(orderRes.data || []);
    } catch (err) {
      console.error("Dashboard fetch failed:", err);
      setError(err.response?.data?.msg || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // ────────────────────────────────────────────────
  // Product Form Handlers
  // ────────────────────────────────────────────────

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + formData.images.length > 3) {
      alert("Maximum 3 images allowed per product");
      return;
    }

    const newFiles = [...formData.images, ...files];
    const newPreviews = [
      ...formData.imagePreviews,
      ...files.map((file) => URL.createObjectURL(file)),
    ];

    setFormData((prev) => ({
      ...prev,
      images: newFiles,
      imagePreviews: newPreviews,
    }));
  };

  const removeImage = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    const newPreviews = formData.imagePreviews.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      images: newImages,
      imagePreviews: newPreviews,
    }));
  };

  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { size: "", color: "", stock: 0 }],
    }));
  };

  const removeVariant = (index) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...formData.variants];
    newVariants[index][field] = field === "stock" ? Number(value) || 0 : value;
    setFormData((prev) => ({ ...prev, variants: newVariants }));
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg("");

    if (formData.category === "Clothing" && formData.variants.length === 0) {
      setError("Please add at least one variant for Clothing products");
      return;
    }

    const data = new FormData();
    data.append("name", formData.name.trim());
    data.append("description", formData.description.trim());
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("variants", JSON.stringify(formData.variants));

    formData.images.forEach((image) => {
      data.append("images", image);
    });

    try {
      const token = localStorage.getItem("adminToken");
      if (editingProduct) {
        await axios.put(`${API_URL}/api/products/${editingProduct._id}`, data, {
          headers: { "x-auth-token": token },
        });
        setSuccessMsg("Product updated successfully!");
      } else {
        await axios.post(`${API_URL}/api/products`, data, {
          headers: { "x-auth-token": token },
        });
        setSuccessMsg("Product added successfully!");
      }

      fetchDashboardData();
      resetProductForm();
    } catch (err) {
      console.error("Product save failed:", err);
      setError(err.response?.data?.msg || "Failed to save product");
    }
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "Clothing",
      images: [],
      imagePreviews: [],
      variants: [],
    });
  };

  const startEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price.toString(),
      category: product.category,
      images: [],
      imagePreviews: product.images || [],
      variants: product.variants || [],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;
    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`${API_URL}/api/products/${id}`, {
        headers: { "x-auth-token": token },
      });
      setSuccessMsg("Product deleted successfully!");
      fetchDashboardData();
    } catch (err) {
      setError("Failed to delete product");
    }
  };

  // ────────────────────────────────────────────────
  // Settings
  // ────────────────────────────────────────────────

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setSettingsForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    setSettingsMsg("");
    try {
      const token = localStorage.getItem("adminToken");
      const data = {};
      if (settingsForm.email.trim()) data.email = settingsForm.email.trim();
      if (settingsForm.password.trim())
        data.password = settingsForm.password.trim();

      if (Object.keys(data).length === 0) {
        setSettingsMsg("No changes to save");
        return;
      }

      await axios.put(`${API_URL}/api/admin/update`, data, {
        headers: { "x-auth-token": token },
      });

      setSettingsMsg("Admin details updated successfully!");
      setSettingsForm({ email: "", password: "" });
    } catch (err) {
      console.error("Admin update failed:", err);
      setSettingsMsg("Failed to update. Check console.");
    }
  };

  // ────────────────────────────────────────────────
  // Order & Message Actions
  // ────────────────────────────────────────────────

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `${API_URL}/api/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { "x-auth-token": token } },
      );
      setSuccessMsg(`Order marked as ${newStatus}`);
      fetchDashboardData();
    } catch (err) {
      setError("Failed to update order status");
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm("Delete this order permanently?")) return;
    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`${API_URL}/api/orders/${id}`, {
        headers: { "x-auth-token": token },
      });
      setSuccessMsg("Order deleted");
      fetchDashboardData();
    } catch (err) {
      setError("Failed to delete order");
    }
  };

  const downloadProof = (url, orderId) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `payment-proof-order-${orderId}-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteMessage = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`${API_URL}/api/messages/${id}`, {
        headers: { "x-auth-token": token },
      });
      setSuccessMsg("Message deleted");
      fetchDashboardData();
    } catch (err) {
      setError("Failed to delete message");
    }
  };

  const logout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/login";
    }
  };

  const stats = {
    products: products.length,
    orders: orders.length,
    messages: messages.length,
    pending: orders.filter((o) => !o.status || o.status === "Pending").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-indigo-500 text-6xl mx-auto mb-6" />
          <p className="text-gray-300 text-xl">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:block overflow-y-auto`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-10">
            <h1 className="text-2xl font-bold text-indigo-400">Admin Panel</h1>
            <button
              className="md:hidden text-3xl text-gray-300"
              onClick={() => setSidebarOpen(false)}
            >
              <FaTimes />
            </button>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => {
                setTab("overview");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                tab === "overview"
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-gray-800"
              }`}
            >
              <FaChartBar className="mr-3" /> Overview
            </button>
            <button
              onClick={() => {
                setTab("products");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                tab === "products"
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-gray-800"
              }`}
            >
              <FaBoxOpen className="mr-3" /> Products
            </button>
            <button
              onClick={() => {
                setTab("orders");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                tab === "orders"
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-gray-800"
              }`}
            >
              <FaUpload className="mr-3" /> Orders
            </button>
            <button
              onClick={() => {
                setTab("messages");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                tab === "messages"
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-gray-800"
              }`}
            >
              <FaEnvelope className="mr-3" /> Messages
            </button>
            <button
              onClick={() => {
                setTab("settings");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                tab === "settings"
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-gray-800"
              }`}
            >
              <FaCog className="mr-3" /> Settings
            </button>
          </nav>

          <button
            onClick={logout}
            className="w-full mt-10 flex items-center px-4 py-3 rounded-lg text-red-400 hover:bg-gray-800 transition"
          >
            <FaSignOutAlt className="mr-3" /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="md:hidden bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-xl font-bold text-indigo-400">Admin Panel</h1>
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-2xl text-gray-300"
        >
          ☰
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-auto md:ml-72">
        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-200 px-6 py-4 rounded-xl mb-8 flex items-center gap-3">
            <FaExclamationTriangle className="text-xl" />
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-900/50 border border-green-700 text-green-200 px-6 py-4 rounded-xl mb-8 flex items-center gap-3">
            <FaCheckCircle className="text-xl" />
            {successMsg}
          </div>
        )}

        {/* Overview Tab */}
        {tab === "overview" && (
          <div>
            <h2 className="text-3xl font-bold mb-10">Dashboard Overview</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="bg-gradient-to-br from-indigo-900 to-indigo-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all">
                <p className="text-indigo-200 text-sm uppercase mb-1 flex items-center gap-2">
                  <FaBoxOpen /> Products
                </p>
                <p className="text-4xl font-bold">{stats.products}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-900 to-purple-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all">
                <p className="text-purple-200 text-sm uppercase mb-1 flex items-center gap-2">
                  <FaUpload /> Orders
                </p>
                <p className="text-4xl font-bold">{stats.orders}</p>
              </div>
              <div className="bg-gradient-to-br from-cyan-900 to-cyan-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all">
                <p className="text-cyan-200 text-sm uppercase mb-1 flex items-center gap-2">
                  <FaEnvelope /> Messages
                </p>
                <p className="text-4xl font-bold">{stats.messages}</p>
              </div>
              <div className="bg-gradient-to-br from-amber-900 to-amber-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all">
                <p className="text-amber-200 text-sm uppercase mb-1">
                  Pending Orders
                </p>
                <p className="text-4xl font-bold">{stats.pending}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
                <h3 className="text-2xl font-bold mb-6">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => setTab("products")}
                    className="bg-indigo-600 hover:bg-indigo-700 py-5 rounded-lg text-lg font-semibold transition transform hover:scale-105"
                  >
                    Add Product
                  </button>
                  <button
                    onClick={() => setTab("orders")}
                    className="bg-purple-600 hover:bg-purple-700 py-5 rounded-lg text-lg font-semibold transition transform hover:scale-105"
                  >
                    View Orders
                  </button>
                </div>
              </div>
              <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
                <h3 className="text-2xl font-bold mb-6">Recent Activity</h3>
                <p className="text-gray-400">
                  {stats.orders > 0
                    ? `Latest order total: $${orders[0]?.total?.toFixed(2) || "—"}`
                    : "No recent activity"}
                </p>
              </div>
            </div>

            {/* Recent Products Preview */}
            <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
              <h3 className="text-2xl font-bold mb-6">Recent Products</h3>
              {products.length === 0 ? (
                <p className="text-gray-400">No products yet</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {products.slice(0, 3).map((product) => (
                    <div
                      key={product._id}
                      className="bg-gray-900 rounded-lg overflow-hidden"
                    >
                      {product.images?.[0] || product.image ? (
                        <img
                          src={product.images?.[0] || product.image}
                          alt={product.name}
                          className="w-full h-40 object-cover"
                        />
                      ) : (
                        <div className="w-full h-40 bg-gray-700 flex items-center justify-center text-gray-500">
                          No image
                        </div>
                      )}
                      <div className="p-4">
                        <p className="font-medium line-clamp-1">
                          {product.name}
                        </p>
                        <p className="text-sm text-green-400">
                          ${Number(product.price).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Products Tab */}
        {tab === "products" && (
          <div>
            <h2 className="text-3xl font-bold mb-8">Manage Products</h2>

            {/* Product Form */}
            <div className="bg-gray-800 rounded-xl p-8 mb-12 border border-gray-700 shadow-2xl">
              <h3 className="text-2xl font-bold mb-6">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>

              <form onSubmit={handleProductSubmit} className="space-y-6">
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Description / Caption
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      Price ($) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
                      required
                      min="1"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2 font-medium">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
                      required
                    >
                      <option value="Clothing">Clothing</option>
                      <option value="Car Parts">Car Parts</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Multiple Images */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Product Images (up to 3)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
                  />

                  {formData.imagePreviews.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-4">
                      {formData.imagePreviews.map((preview, i) => (
                        <div key={i} className="relative">
                          <img
                            src={preview}
                            alt={`Preview ${i + 1}`}
                            className="w-32 h-32 object-cover rounded-lg border border-gray-600"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Variants - only for Clothing */}
                {formData.category === "Clothing" && (
                  <div className="border-t border-gray-700 pt-6">
                    <div className="flex justify-between items-center mb-4">
                      <label className="block text-gray-300 font-medium">
                        Variants (Size, Color, Stock)
                      </label>
                      <button
                        type="button"
                        onClick={addVariant}
                        className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                      >
                        <FaPlus /> Add Variant
                      </button>
                    </div>

                    {formData.variants.map((variant, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4 items-end"
                      >
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">
                            Size
                          </label>
                          <input
                            type="text"
                            value={variant.size}
                            onChange={(e) =>
                              handleVariantChange(index, "size", e.target.value)
                            }
                            placeholder="M, L, XL..."
                            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">
                            Color
                          </label>
                          <input
                            type="text"
                            value={variant.color}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "color",
                                e.target.value,
                              )
                            }
                            placeholder="Black, Red..."
                            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">
                            Stock
                          </label>
                          <input
                            type="number"
                            value={variant.stock}
                            onChange={(e) =>
                              handleVariantChange(
                                index,
                                "stock",
                                e.target.value,
                              )
                            }
                            placeholder="0"
                            min="0"
                            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="bg-red-600 hover:bg-red-700 px-4 py-3 rounded-lg text-white flex items-center justify-center"
                        >
                          <FaMinus />
                        </button>
                      </div>
                    ))}

                    {formData.variants.length === 0 && (
                      <p className="text-gray-500 text-sm italic">
                        No variants added yet. Click "Add Variant" above.
                      </p>
                    )}
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-4 rounded-lg font-bold transition flex items-center justify-center"
                  >
                    {editingProduct ? "Update Product" : "Add Product"}
                  </button>

                  {editingProduct && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="flex-1 bg-gray-700 hover:bg-gray-600 py-4 rounded-lg font-bold transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Products List */}
            <h3 className="text-2xl font-bold mb-6">
              All Products ({products.length})
            </h3>

            {products.length === 0 ? (
              <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
                <FaBoxOpen className="text-6xl text-gray-500 mx-auto mb-4" />
                <p className="text-xl text-gray-400">No products yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-lg hover:shadow-2xl transition-shadow"
                  >
                    {product.images?.length > 0 ? (
                      <div className="relative h-56">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                        {product.images.length > 1 && (
                          <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                            {product.images.length} images
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-56 bg-gray-700 flex items-center justify-center text-gray-400">
                        No image
                      </div>
                    )}

                    <div className="p-6">
                      <h4 className="text-xl font-bold mb-2 line-clamp-2">
                        {product.name}
                      </h4>
                      <p className="text-gray-400 mb-4 line-clamp-3">
                        {product.description || "No description provided"}
                      </p>

                      <div className="flex justify-between items-center mb-4">
                        <span className="text-2xl font-bold text-green-400">
                          $
                          {Number(product.price).toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                        <span className="bg-gray-700 px-4 py-1 rounded-full text-sm">
                          {product.category}
                        </span>
                      </div>

                      {product.variants?.length > 0 && (
                        <p className="text-sm text-gray-500 mb-4">
                          Variants: {product.variants.length}
                        </p>
                      )}

                      <div className="flex space-x-3">
                        <button
                          onClick={() => startEditProduct(product)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg flex items-center justify-center text-sm"
                        >
                          <FaEdit className="mr-2" /> Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product._id)}
                          className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-lg flex items-center justify-center text-sm"
                        >
                          <FaTrash className="mr-2" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {tab === "orders" && (
          <div>
            <h2 className="text-3xl font-bold mb-10">
              Orders & Payment Proofs ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
                <FaUpload className="text-7xl text-gray-500 mx-auto mb-6" />
                <p className="text-2xl text-gray-400 mb-4">
                  No orders received yet
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 shadow-lg hover:shadow-2xl transition-all duration-200"
                  >
                    <div className="p-6 md:p-8">
                      {/* Header */}
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <div>
                          <h3 className="text-xl font-bold">{order.name}</h3>
                          <p className="text-indigo-400 text-sm mt-1">
                            {order.email}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-400">
                            ${Number(order.total).toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(order.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div>
                          <p className="text-gray-400 mb-1 text-sm font-medium">
                            Address
                          </p>
                          <p className="text-gray-200 break-words">
                            {order.address}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 mb-1 text-sm font-medium">
                            Method
                          </p>
                          <p className="text-gray-200 capitalize">
                            {order.method}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 mb-1 text-sm font-medium">
                            Status
                          </p>
                          <select
                            value={order.status || "Pending"}
                            onChange={(e) =>
                              updateOrderStatus(order._id, e.target.value)
                            }
                            className="bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white w-full focus:outline-none focus:border-indigo-500 text-sm"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="mb-8">
                        <p className="text-gray-400 mb-3 text-sm font-medium">
                          Items
                        </p>
                        <div className="bg-gray-900 rounded-lg p-4">
                          <ul className="space-y-2 text-gray-200 text-sm">
                            {order.items.map((item, i) => (
                              <li key={i} className="flex justify-between">
                                <span>
                                  {item.name} × {item.quantity}
                                </span>
                                <span>
                                  ${(item.price * item.quantity).toFixed(2)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Proof */}
                      {order.proof ? (
                        <div className="mb-8">
                          <p className="text-gray-400 mb-3 text-sm font-medium">
                            Payment Proof
                          </p>
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <div
                              className="relative group cursor-pointer max-w-xs"
                              onClick={() => setSelectedProof(order.proof)}
                            >
                              <img
                                src={order.proof}
                                alt="Payment proof thumbnail"
                                className="rounded-lg border border-gray-600 object-contain max-h-64 transition group-hover:opacity-90"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center rounded-lg">
                                <FaEye className="text-white text-4xl" />
                              </div>
                            </div>

                            <button
                              onClick={() =>
                                downloadProof(order.proof, order._id)
                              }
                              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition text-sm font-medium"
                            >
                              <FaDownload /> Download Proof
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-yellow-400 mb-8 italic text-sm">
                          No payment proof uploaded
                        </p>
                      )}

                      {/* Delete */}
                      <button
                        onClick={() => deleteOrder(order._id)}
                        className="bg-red-600/80 hover:bg-red-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 transition text-sm font-medium"
                      >
                        <FaTrash /> Delete Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Messages Tab */}
        {tab === "messages" && (
          <div>
            <h2 className="text-3xl font-bold mb-10">
              Customer Messages ({messages.length})
            </h2>

            {messages.length === 0 ? (
              <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
                <FaEnvelope className="text-7xl text-gray-500 mx-auto mb-6" />
                <p className="text-2xl text-gray-400 mb-4">No messages yet</p>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg) => (
                  <div
                    key={msg._id}
                    className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-lg">{msg.name}</h4>
                        <p className="text-indigo-400 text-sm">{msg.email}</p>
                      </div>
                      <span className="text-gray-500 text-sm">
                        {new Date(msg.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-gray-200 mb-6 whitespace-pre-wrap">
                      {msg.message}
                    </p>

                    <button
                      onClick={() => deleteMessage(msg._id)}
                      className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg text-sm flex items-center transition"
                    >
                      <FaTrash className="mr-2" /> Delete Message
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {tab === "settings" && (
          <div>
            <h2 className="text-3xl font-bold mb-8">Admin Settings</h2>

            <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-2xl max-w-lg">
              <form onSubmit={handleUpdateAdmin} className="space-y-6">
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    New Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={settingsForm.email}
                    onChange={handleSettingsChange}
                    placeholder="admin@example.com"
                    className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave blank to keep current email
                  </p>
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    New Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={settingsForm.password}
                    onChange={handleSettingsChange}
                    placeholder="••••••••"
                    className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500 text-white"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave blank to keep current password
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-lg font-bold transition flex items-center justify-center"
                >
                  Update Admin Details
                </button>

                {settingsMsg && (
                  <p
                    className={`mt-4 text-center font-medium ${
                      settingsMsg.includes("success")
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {settingsMsg}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {/* Proof Modal */}
        {selectedProof && (
          <div
            className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedProof(null)}
          >
            <div
              className="relative max-w-5xl w-full max-h-[90vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 text-white text-4xl bg-black/60 rounded-full w-14 h-14 flex items-center justify-center hover:bg-black/80 transition"
                onClick={() => setSelectedProof(null)}
              >
                <FaTimes />
              </button>
              <img
                src={selectedProof}
                alt="Full payment proof"
                className="w-full max-h-[85vh] object-contain rounded-xl shadow-2xl cursor-zoom-in"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
