import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useUser } from "./UserContext";
import type { Product } from "./CartContext";

function Admin() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Array<Product & { stock?: number; sold?: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    image: "",
    stock: "",
    sold: "",
    category: "dog",
  });
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }
    fetchProducts();
  }, [user, navigate]);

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
            stock: p.stock !== undefined ? Number(p.stock) : undefined,
            sold: p.sold !== undefined ? Number(p.sold) : undefined,
            category: p.category || undefined,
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
    try {
      const res = await axios.post(
        "http://localhost/petshop_api/add_product.php",
        {
          title: formData.title,
          price: parseFloat(formData.price),
          description: formData.description,
          image: formData.image,
          category: formData.category,
          stock: formData.stock ? parseInt(formData.stock) : 10,
        },
        { withCredentials: true }
      );
      if (res.data.status === "success") {
        setFormData({ title: "", price: "", description: "", image: "", stock: "", sold: "", category: "dog" });
        setShowAddForm(false);
        fetchProducts();
        alert("Product added successfully!");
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
          stock: formData.stock ? parseInt(formData.stock) : undefined,
        },
        { withCredentials: true }
      );
      if (res.data.status === "success") {
        setEditingId(null);
        setFormData({ title: "", price: "", description: "", image: "", stock: "", sold: "", category: "dog" });
        fetchProducts();
        alert("Product updated successfully!");
      } else {
        alert("Failed to update product");
      }
    } catch (err) {
      alert("Failed to update product");
      console.error(err);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ title: "", price: "", description: "", image: "", stock: "", sold: "", category: "dog" });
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

  const startAddForm = () => {
    setShowAddForm(true);
    setEditingId(null);
    setFormData({ title: "", price: "", description: "", image: "", stock: "", sold: "", category: "dog" });
  };

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-2 text-orange-600">🐾 Admin Dashboard</h1>
          <p className="text-gray-600">Manage your pet shop products</p>
        </div>

        <div className="mb-8">
          <button
            onClick={startAddForm}
            disabled={showAddForm || editingId !== null}
            className="bg-gradient-to-r from-green-400 to-green-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-green-500 hover:to-green-700 transition disabled:bg-gray-400"
          >
            ➕ Add New Product
          </button>
        </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingId !== null) && (
        <form
          onSubmit={(e) => {
            if (editingId !== null) {
              handleEditProduct(e, editingId);
            } else {
              handleAddProduct(e);
            }
          }}
          className="mb-8 bg-white p-8 rounded-xl border-2 border-orange-200 shadow-lg"
        >
          <h2 className="text-2xl font-bold mb-6 text-orange-600">
            {editingId !== null ? "✏️ Edit Product" : "📝 Add New Product"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Product Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="border-2 border-orange-200 p-3 rounded-lg focus:outline-none focus:border-orange-500 bg-orange-50"
              required
            />
            <input
              type="number"
              placeholder="Price"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="border-2 border-orange-200 p-3 rounded-lg focus:outline-none focus:border-orange-500 bg-orange-50"
              step="0.01"
              required
            />
            <input
              type="number"
              placeholder="Stock"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              className="border-2 border-orange-200 p-3 rounded-lg focus:outline-none focus:border-orange-500 bg-orange-50"
              min="0"
              required
            />
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="border-2 border-orange-200 p-3 rounded-lg focus:outline-none focus:border-orange-500 bg-orange-50 font-semibold"
              required
            >
              <option value="dog"> Dog</option>
              <option value="cat"> Cat</option>
            </select>
          </div>
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="border-2 border-orange-200 p-3 rounded-lg w-full mt-4 focus:outline-none focus:border-orange-500 bg-orange-50"
            rows={3}
          />
          
          <div className="mt-6">
            <label className="block text-gray-700 font-semibold mb-3">🖼️ Product Image</label>
            {formData.image && (
              <div className="mb-3">
                <img src={formData.image} alt="Preview" className="h-32 w-32 object-cover rounded-lg border-2 border-orange-200 shadow" />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, image: "" })}
                  className="mt-2 text-red-500 text-sm hover:text-red-700 font-semibold"
                >
                  🗑️ Remove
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
              className="bg-gradient-to-r from-blue-400 to-blue-600 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg transition"
            >
              {editingId !== null ? "✅ Update Product" : "➕ Add Product"}
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="bg-gray-400 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-gray-500 transition"
            >
              ❌ Cancel
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-orange-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-orange-500 text-white font-semibold">
                <th className="p-4 text-left"> ID</th>
                <th className="p-4 text-left"> Title</th>
                <th className="p-4 text-left">Category</th>
                <th className="p-4 text-left"> Price</th>
                <th className="p-4 text-left"> Description</th>
                <th className="p-4 text-left"> Stock</th>
                <th className="p-4 text-left"> Sold</th>
                <th className="p-4 text-left"> Actions</th>
            </tr>
            </thead>
            <tbody>
              {products.map((product, idx) => (
                <tr key={product.id} className={`${idx % 2 === 0 ? 'bg-orange-50' : 'bg-white'} border-b border-orange-100 hover:bg-orange-100 transition`}>
                  <td className="p-4 font-semibold text-gray-700">{product.id}</td>
                  <td className="p-4 font-medium text-gray-800">{product.title}</td>
                  <td className="p-4">
                    {product.category === "dog" ? (
                      <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-semibold text-sm"> Dog</span>
                    ) : product.category === "cat" ? (
                      <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full font-semibold text-sm"> Cat</span>
                    ) : (
                      <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-full font-semibold text-sm">-</span>
                    )}
                  </td>
                  <td className="p-4 text-green-600 font-semibold">฿{product.price}</td>
                  <td className="p-4 text-gray-600 max-w-xs truncate">{product.description}</td>
                  <td className="p-4">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold text-sm">
                      {product.stock ?? '-'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-semibold text-sm">
                      {product.sold ?? '-'}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2">
                    <button
                      className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded font-semibold shadow"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingId(product.id);
                        setFormData({
                          title: product.title,
                          price: product.price.toString(),
                          description: product.description || "",
                          image: product.image || "",
                          stock: product.stock?.toString() || "",
                          sold: product.sold?.toString() || "",
                          category: product.category || "dog",
                        });
                      }}
                    >
                       Edit
                    </button>
                    <button
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded font-semibold shadow"
                      onClick={() => {
                        if (window.confirm("Are you sure you want to delete this product?")) {
                          handleDeleteProduct(product.id);
                        }
                      }}
                    >
                       Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {products.length === 0 && (
        <p className="text-center text-gray-500 mt-8 text-lg">🐾 No products found. Add one to get started!</p>
      )}
      </div>
    </div>
  );
}

export default Admin;
