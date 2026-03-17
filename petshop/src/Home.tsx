import { Link } from "react-router-dom";
import FeaturedProducts from "./components/FeaturedProducts";

function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex-1">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-4">KK SHOP</h1>
            <p className="text-lg text-orange-50 mb-6">Your one-stop shop for premium pet care products and supplies. From food to toys, we have everything your furry friends need.</p>
            <div className="flex gap-4">
              <Link to="/products" className="bg-white text-orange-600 font-bold px-6 py-3 rounded-lg hover:bg-orange-50 transition">
                Shop Now
              </Link>
              <Link to="/products" className="border-2 border-white text-white font-bold px-6 py-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition">
                View Products
              </Link>
            </div>
          </div>
          <div className="flex-1 text-6xl md:text-8xl text-opacity-20">🐾</div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="bg-gradient-to-b from-white to-gray-50 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4 text-gray-800">Why Choose KK SHOP?</h2>
          <p className="text-center text-gray-600 mb-12 text-lg">Discover what makes us the pet lovers' favorite choice</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition text-center border-t-4 border-orange-500">
              <div className="text-6xl mb-4">✓</div>
              <h3 className="font-bold text-2xl mb-3 text-gray-800">Quality Products</h3>
              <p className="text-gray-600 leading-relaxed">We carefully select only the best brands and products to ensure your pets get top-tier care.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition text-center border-t-4 border-blue-500">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="font-bold text-2xl mb-3 text-gray-800">Fast Delivery</h3>
              <p className="text-gray-600 leading-relaxed">Quick and reliable shipping that gets your pet supplies to your doorstep in no time.</p>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition text-center border-t-4 border-green-500">
              <div className="text-6xl mb-4">💝</div>
              <h3 className="font-bold text-2xl mb-3 text-gray-800">Best Prices</h3>
              <p className="text-gray-600 leading-relaxed">Competitive pricing with unbeatable value for high-quality pet care products.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <FeaturedProducts />

      {/* Call to Action Section */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Shop?</h2>
          <p className="text-orange-50 text-lg mb-6">Browse our complete collection of pet supplies and find everything you need</p>
          <Link to="/products" className="inline-block bg-white text-orange-600 font-bold px-8 py-4 rounded-lg hover:bg-orange-50 transition transform hover:scale-105">
            View All Products →
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;