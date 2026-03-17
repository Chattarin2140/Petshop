import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-12">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🐾</span>
              <span className="text-xl font-bold text-orange-500">KK SHOP</span>
            </div>
            <p className="text-sm text-gray-400">Your trusted partner for premium pet care products and supplies.</p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-bold text-white mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-orange-500 transition">All Products</Link></li>
              <li><Link to="/products?category=dog" className="hover:text-orange-500 transition">Dog Supplies</Link></li>
              <li><Link to="/products?category=cat" className="hover:text-orange-500 transition">Cat Supplies</Link></li>
              
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-bold text-white mb-4">Help</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-orange-500 transition">About Us</a></li>
              <li><a href="#" className="hover:text-orange-500 transition">Contact</a></li>
              <li><a href="#" className="hover:text-orange-500 transition">Shipping Info</a></li>
              <li><a href="#" className="hover:text-orange-500 transition">Returns</a></li>
            </ul>
          </div>

          {/* Follow */}
          <div>
            <h4 className="font-bold text-white mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-orange-500 transition text-lg">👍</a>
              <a href="#" className="text-gray-400 hover:text-orange-500 transition text-lg">🐦</a>
              <a href="#" className="text-gray-400 hover:text-orange-500 transition text-lg">📷</a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-400">
          <p>&copy; 2026 Happy Paws. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
