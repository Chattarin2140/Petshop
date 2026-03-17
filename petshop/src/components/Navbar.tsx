import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../CartContext";
import { useUser } from "../UserContext";
import { useState } from "react";

function Navbar() {
  const { user, refreshUser } = useUser();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = async () => {
    try {
      await axios.get("http://localhost/petshop_api/logout.php", { withCredentials: true });
    } catch (e) {
      // ignore
    }
    await refreshUser();
    navigate("/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) navigate(`/products?search=${encodeURIComponent(q)}`);
    else navigate("/products");
  };

  return (
    <header className="bg-white shadow">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <span className="text-2xl">🐾</span>
          <span className="text-xl font-bold text-orange-500">KK Shop</span>
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="flex items-center border-2 border-gray-200 rounded-full overflow-hidden focus-within:border-orange-400 transition bg-gray-50">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาสินค้า..."
              className="flex-1 px-4 py-2 bg-transparent outline-none text-sm text-gray-700"
            />
            <button type="submit" className="px-4 py-2 text-gray-400 hover:text-orange-500 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
            </button>
          </div>
        </form>

        <nav className="flex items-center gap-6 text-gray-700">
          <Link to="/" className="hover:text-orange-500">Home</Link>
          <Link to="/products" className="hover:text-orange-500">Products</Link>
          {!user && <Link to="/login" className="hover:text-orange-500">Login</Link>}
          {!user && <Link to="/register" className="hover:text-orange-500">Register</Link>}
          {user && user.role === "admin" && (
            <Link to="/admin" className="font-medium bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100">
              Admin
            </Link>
          )}
          {user && <Link to="/profile" className="font-medium">{user.username}</Link>}
          {user && (
            <button
              onClick={handleLogout}
              className="ml-2 bg-red-50 text-red-600 px-3 py-1 rounded hover:bg-red-100"
            >
              Logout
            </button>
          )}

          {/* Cart */}
          <Link to="/cart" className="ml-4 flex items-center gap-2 hover:text-orange-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
            </svg>
            <CartBadge />
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

function CartBadge() {
  try {
    const { totalCount } = useCart();
    return (
      <span className="text-sm bg-orange-500 text-white px-2 py-0.5 rounded">{totalCount}</span>
    );
  } catch (e) {
    return <span className="text-sm">Cart</span>;
  }
}