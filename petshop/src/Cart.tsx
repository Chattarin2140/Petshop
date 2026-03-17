import { useEffect, useState } from "react";
import axios from "axios";
import { useCart } from "./CartContext";
import { useNavigate } from "react-router-dom";

type Address = { id: number; name: string; phone: string; address: string; province: string; postal_code: string; is_default: boolean };

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalCount, totalPrice } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost/petshop_api/get_addresses.php", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.status === "success") {
          setAddresses(data.addresses || []);
          const def = (data.addresses || []).find((a: Address) => a.is_default);
          if (def) setSelectedAddressId(def.id);
          else if (data.addresses?.length > 0) setSelectedAddressId(data.addresses[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const handleCheckout = async () => {
    if (items.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (addresses.length > 0 && !selectedAddressId) {
      alert("กรุณาเลือกที่อยู่จัดส่ง");
      return;
    }

    setIsCheckingOut(true);
    try {
      const orderItems = items.map((item) => ({
        id: item.product.id,
        quantity: item.quantity,
      }));

      const res = await axios.post(
        "http://localhost/petshop_api/orders.php",
        { items: orderItems, address_id: selectedAddressId },
        { withCredentials: true }
      );

      if (res.data.status === "success") {
        setOrderSuccess(true);
        clearCart();
        setTimeout(() => navigate("/profile"), 2000);
      } else {
        alert("Failed to place order: " + (res.data.message || "Unknown error"));
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || "Unknown error";
      alert("Failed to place order: " + errorMsg);
      console.error("Checkout error:", err);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-3xl font-bold mb-4">Your Cart</h2>
        <p className="text-gray-600 mb-6">Your cart is empty.</p>
        <a href="/products" className="inline-block bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600">
          Continue Shopping
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {orderSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl px-10 py-8 flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-9 h-9 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-gray-800">สั่งซื้อสำเร็จ!</p>
            <p className="text-sm text-gray-400">กำลังนำไปยังประวัติคำสั่งซื้อ...</p>
          </div>
        </div>
      )}
      <h2 className="text-4xl font-bold mb-8">Shopping Cart</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((it) => (
            <div key={it.product.id} className="flex items-center gap-4 border border-gray-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition">
              {it.product.image && (
                <img src={it.product.image} alt={it.product.title} className="w-20 h-20 object-cover rounded-lg" />
              )}

              <div className="flex-1">
                <div className="font-bold text-gray-800">{it.product.title}</div>
                <div className="text-sm text-orange-600 font-semibold mt-1">฿{it.product.price}</div>
              </div>

              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => updateQuantity(it.product.id, it.quantity - 1)}
                  className="px-3 py-1 hover:bg-white rounded transition"
                >
                  −
                </button>
                <div className="px-3 font-semibold">{it.quantity}</div>
                <button
                  onClick={() => updateQuantity(it.product.id, it.quantity + 1)}
                  className="px-3 py-1 hover:bg-white rounded transition"
                >
                  +
                </button>
              </div>

              <div className="text-right min-w-24">
                <div className="font-bold text-gray-800">฿{it.product.price * it.quantity}</div>
                <button onClick={() => removeItem(it.product.id)} className="text-xs text-red-500 mt-2 hover:text-red-700">Remove</button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="border border-gray-200 rounded-lg p-6 bg-gray-50 sticky top-24">
            <h3 className="font-bold text-lg mb-4">Order Summary</h3>
            
            <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
              <div className="flex justify-between text-gray-600">
                <span>Items:</span>
                <span className="font-semibold text-gray-800">{totalCount}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span className="font-semibold text-gray-800">฿{totalPrice}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping:</span>
                <span className="font-semibold text-gray-800">Free</span>
              </div>
            </div>

            <div className="flex justify-between text-xl font-bold mb-6 text-gray-800">
              <span>Total:</span>
              <span className="text-orange-600">฿{totalPrice}</span>
            </div>

            {/* Shipping Address */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-800 text-sm">📍 ที่อยู่จัดส่ง</h4>
                <a href="/profile" className="text-xs text-orange-500 hover:text-orange-700">จัดการที่อยู่ ›</a>
              </div>
              {addresses.length === 0 ? (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                  <p className="text-orange-700 text-xs mb-2">ยังไม่มีที่อยู่จัดส่ง</p>
                  <a href="/profile" className="text-xs bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600">เพิ่มที่อยู่</a>
                </div>
              ) : (
                <div className="space-y-2">
                  {addresses.map((addr) => (
                    <label key={addr.id} className={`flex items-start gap-2 border rounded-lg p-3 cursor-pointer transition ${
                      selectedAddressId === addr.id
                        ? "border-orange-400 bg-orange-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-orange-500"
                      />
                      <div className="text-xs leading-relaxed">
                        <p className="font-semibold text-gray-800">{addr.name} | {addr.phone}</p>
                        <p className="text-gray-600">{addr.address}</p>
                        <p className="text-gray-500">{addr.province} {addr.postal_code}</p>
                        {addr.is_default && <span className="text-orange-500 font-medium">ค่าเริ่มต้น</span>}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition mb-3 disabled:bg-gray-400"
            >
              {isCheckingOut ? "Processing..." : "Checkout"}
            </button>
            <button onClick={() => clearCart()} className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-100 transition">
              Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
