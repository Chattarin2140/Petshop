import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "./components/ProductCard";
import type { Product } from "./CartContext";
import { useUser } from "./UserContext";
import { useSearchParams } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState<string>(searchParams.get("category") || "all");
  const [search, setSearch] = useState<string>(searchParams.get("search") || "");
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    image: "",
    category: "dog",
  });
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Validate product form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Product title is required";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!formData.price) {
      newErrors.price = "Price is required";
    } else if (parseFloat(formData.price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData.price)) {
      newErrors.price = "Price must be a valid number (max 2 decimals)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost/petshop_api/get_products.php");
      if (res.data.status === "success") {
        setProducts(
          res.data.products.map((p: any) => ({
            id: Number(p.id),
            title: p.title,
            price: Number(p.price),
            description: p.description,
            image: p.image,
            category: p.category || "dog", // default to dog if missing
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const res = await axios.post(
        "http://localhost/petshop_api/add_product.php",
        {
          title: formData.title,
          price: parseFloat(formData.price),
          description: formData.description,
          image: formData.image,
          category: formData.category,
        },
        { withCredentials: true }
      );
      if (res.data.status === "success") {
        setFormData({ title: "", price: "", description: "", image: "", category: "dog" });
        setShowAddForm(false);
        setErrors({});
        fetchProducts();
      } else {
        const errorMsg = res.data.message || "Unknown error";
        alert("Failed to add product: " + errorMsg);
        console.error("API Error:", res.data);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || "Unknown error";
      alert("Failed to add product: " + errorMsg);
      console.error("Full error:", err);
    }
  };

  const handleEditProduct = async (e: React.FormEvent, productId: number) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const res = await axios.post(
        "http://localhost/petshop_api/edit_product.php",
        {
          id: productId,
          title: formData.title,
          price: parseFloat(formData.price),
          description: formData.description,
          image: formData.image,
          category: formData.category,
        },
        { withCredentials: true }
      );
      if (res.data.status === "success") {
        setEditingId(null);
        setFormData({ title: "", price: "", description: "", image: "", category: "dog" });
        setErrors({});
        fetchProducts();
      } else {
        const errorMsg = res.data.message || "Unknown error";
        alert("Failed to update product: " + errorMsg);
        console.error("API Error:", res.data);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || "Unknown error";
      alert("Failed to update product: " + errorMsg);
      console.error("Full error:", err);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        const res = await axios.post(
          "http://localhost/petshop_api/delete_product.php",
          { id: productId },
          { withCredentials: true }
        );
        if (res.data.status === "success") {
          setProducts(products.filter((p) => p.id !== productId));
          alert("Product deleted successfully!");
        } else {
          const errorMsg = res.data.message || "Unknown error";
          alert("Failed to delete product: " + errorMsg);
          console.error("API Error:", res.data);
        }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || err.message || "Unknown error";
        alert("Failed to delete product: " + errorMsg);
        console.error("Full error:", err);
      }
    }
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      title: product.title,
      price: product.price.toString(),
      description: product.description || "",
      image: product.image || "",
      category: product.category || "dog",
    });
    setShowAddForm(false);
    setErrors({});
  };

  const startAddForm = () => {
    setShowAddForm(true);
    setEditingId(null);
    setFormData({ title: "", price: "", description: "", image: "", category: "dog" });
    setErrors({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ title: "", price: "", description: "", image: "", category: "dog" });
    setErrors({});
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append("image", file);

    try {
      const res = await axios.post("http://localhost/petshop_api/upload_image.php", formDataUpload, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data.status === "success") {
        setFormData({ ...formData, image: res.data.image_url });
        alert("Image uploaded successfully!");
      } else {
        const errorMsg = res.data.message || "Unknown error";
        alert("Failed to upload image: " + errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || "Unknown error";
      alert("Failed to upload image: " + errorMsg);
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Category Filters */}
        <div className="mb-6 flex justify-center gap-3">
          <button
            className={`px-6 py-2 rounded-full font-semibold transition-all shadow-md hover:shadow-lg ${
              category === "all"
                ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                : "bg-white text-gray-700 border-2 border-blue-200 hover:border-blue-400"
            }`}
            onClick={() => { setCategory("all"); setSearch(""); }}
          >
             All products
          </button>
          <button
            className={`px-6 py-2 rounded-full font-semibold transition-all shadow-md hover:shadow-lg ${
              category === "dog"
                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white"
                : "bg-white text-gray-700 border-2 border-orange-200 hover:border-orange-400"
            }`}
            onClick={() => setCategory("dog")}
          >
             Dog
          </button>
          <button
            className={`px-6 py-2 rounded-full font-semibold transition-all shadow-md hover:shadow-lg ${
              category === "cat"
                ? "bg-gradient-to-r from-pink-500 to-pink-600 text-white"
                : "bg-white text-gray-700 border-2 border-pink-200 hover:border-pink-400"
            }`}
            onClick={() => setCategory("cat")}
          >
            Cat
          </button>
        </div>

        {/* Search result label */}
        {search && (
          <div className="mb-6 flex items-center gap-2 justify-center">
            <span className="text-gray-600 text-sm">ผลการค้นหา: <span className="font-semibold text-orange-500">&ldquo;{search}&rdquo;</span></span>
            <button onClick={() => setSearch("")} className="text-xs text-gray-400 hover:text-red-500 transition">✕ ล้าง</button>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600">
            🛍️ Our Products
          </h2>
          <p className="text-gray-600 text-lg">Discover our wide range of quality pet products</p>
        </div>

      {user && user.role === "admin" && (
        <div className="mb-8">
          <button
            onClick={startAddForm}
            disabled={showAddForm || editingId !== null}
            className="bg-gradient-to-r from-green-400 to-green-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-green-500 hover:to-green-700 transition disabled:bg-gray-400"
          >
            {showAddForm ? "❌ Cancel" : "➕ Add New Product"}
          </button>

          {(showAddForm || editingId !== null) && (
            <form
              onSubmit={(e) => {
                if (editingId !== null) {
                  handleEditProduct(e, editingId);
                } else {
                  handleAddProduct(e);
                }
              }}
              className="mt-6 bg-white p-8 rounded-xl border-2 border-orange-200 shadow-lg"
            >
              <h2 className="text-2xl font-bold mb-6 text-orange-600">
                {editingId !== null ? " Edit Product" : " Add New Product"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    placeholder="Product Title"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (errors.title) setErrors({ ...errors, title: "" });
                    }}
                    className={`w-full border-2 p-3 rounded-lg bg-orange-50 focus:outline-none focus:border-orange-500 transition ${
                      errors.title ? "border-red-500" : "border-orange-200"
                    }`}
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                  )}
                </div>
                <div>
                  <input
                    type="number"
                    placeholder="Price"
                    value={formData.price}
                    onChange={(e) => {
                      setFormData({ ...formData, price: e.target.value });
                      if (errors.price) setErrors({ ...errors, price: "" });
                    }}
                    className={`w-full border-2 p-3 rounded-lg bg-orange-50 focus:outline-none focus:border-orange-500 transition ${
                      errors.price ? "border-red-500" : "border-orange-200"
                    }`}
                    step="0.01"
                  />
                  {errors.price && (
                    <p className="text-red-500 text-sm mt-1">{errors.price}</p>
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">🐾 Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border-2 border-orange-200 p-3 rounded-lg bg-orange-50 focus:outline-none focus:border-orange-500"
                  >
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="food">Food</option>
                  </select>
                </div>
              </div>
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="border-2 border-orange-200 p-3 rounded-lg w-full mt-6 bg-orange-50 focus:outline-none focus:border-orange-500 transition"
                rows={3}
              />
              
              <div className="mt-6">
                <label className="block text-gray-700 font-semibold mb-3"> Product Image</label>
                {formData.image && (
                  <div className="mb-3">
                    <img src={formData.image} alt="Preview" className="h-32 w-32 object-cover rounded-lg border-2 border-orange-200 shadow" />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image: "" })}
                      className="mt-2 text-red-500 text-sm hover:text-red-700 font-semibold"
                    >
                      🗑️Remove
                    </button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="border-2 border-dashed border-orange-300 p-4 rounded-lg w-full bg-orange-50 cursor-pointer hover:border-orange-500 transition"
                />
                {uploading && <p className="text-orange-600 text-sm mt-2 font-semibold">⏳ Uploading...</p>}
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-green-400 to-green-600 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg transition flex-1"
                >
                  {editingId !== null ? "✅ Update Product" : "➕ Add Product"}
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="bg-gray-400 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-gray-500 transition flex-1"
                >
                  ❌ Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-600">⏳ Loading products...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-8">
          {products
            .filter((p) => (category === "all" || p.category === category) && (!search || p.title.toLowerCase().includes(search.toLowerCase()) || (p.description || "").toLowerCase().includes(search.toLowerCase())))
            .map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onDelete={user?.role === "admin" ? () => handleDeleteProduct(p.id) : undefined}
                onEdit={user?.role === "admin" ? () => startEdit(p) : undefined}
              />
            ))}
        </div>
      )}
      </div>
    </div>
  );
}
