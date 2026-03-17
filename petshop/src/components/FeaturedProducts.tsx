import { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "./ProductCard";
import type { Product } from "../CartContext";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost/petshop_api/get_products.php");
      if (res.data.status === "success") {
        // Only show first 6 products as featured
        const featuredProducts = res.data.products.slice(0, 6).map((p: any) => ({
          id: Number(p.id),
          title: p.title,
          price: Number(p.price),
          description: p.description,
          image: p.image,
        }));
        setProducts(featuredProducts);
      }
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-3">⭐ Featured Products</h2>
          <p className="text-gray-600 text-lg">Check out our bestselling pet supplies</p>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading featured products...</div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">No products available</div>
        )}
      </div>
    </div>
  );
}
