import React from "react";
import { useCart } from "../CartContext";
import type { Product as PType } from "../CartContext";
import { useUser } from "../UserContext";

export default function ProductCard({
  product,
  onDelete,
  onEdit,
}: {
  product: PType;
  onDelete?: () => void;
  onEdit?: () => void;
}) {
  const { addItem } = useCart();
  const { user } = useUser();
  const [added, setAdded] = React.useState(false);

  const handleAdd = () => {
    if (!user) {
      alert("กรุณาเข้าสู่ระบบก่อนเพิ่มสินค้าลงตะกร้า");
      return;
    }
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl bg-white transition-all duration-300 hover:-translate-y-2">
      {product.image && (
        <div className="relative bg-gray-100 aspect-[3/4] w-full overflow-hidden" style={{ borderTopLeftRadius: '0.75rem', borderTopRightRadius: '0.75rem' }}>
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
            style={{ borderTopLeftRadius: '0.75rem', borderTopRightRadius: '0.75rem' }}
          />
        </div>
      )}

      <div className="p-5">
        <h3 className="font-bold text-lg text-gray-800">{product.title}</h3>
        <p className="text-sm text-gray-500 mt-2 line-clamp-2">{product.description}</p>
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <div className="text-orange-600 font-bold text-xl">฿{product.price}</div>
            <button
              onClick={handleAdd}
              className={`font-semibold px-4 py-2 rounded-lg transition-all ${
                added
                  ? "bg-green-500 text-white"
                  : "bg-orange-500 text-white hover:bg-orange-600 active:scale-95"
              }`}
              disabled={!user}
            >
              {added ? "Added ✓" : "Add"}
            </button>
          </div>
          {(onDelete || onEdit) && (
            <div className="flex gap-2 mt-3">
              {onEdit && (
                <button
                  onClick={onEdit}
                  className="w-1/2 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 rounded-lg text-base font-semibold hover:from-blue-600 hover:to-blue-700 hover:shadow-lg transition-all duration-200 active:scale-95 shadow-md"
                >
                  ✏️ Edit
                </button>
              )}
              {onDelete && (
                <button
                  onClick={onDelete}
                  className="w-1/2 bg-gradient-to-r from-red-500 to-red-600 text-white py-2 rounded-lg text-base font-semibold hover:from-red-600 hover:to-red-700 hover:shadow-lg transition-all duration-200 active:scale-95 shadow-md"
                >
                  🗑️ Delete
                </button>
              )}
            </div>
          )}
        </div>
        {!user && (
          <div className="mt-2 text-red-500 text-sm text-center">
            คุณต้องเข้าสู่ระบบก่อน
          </div>
        )}

        {/* ปุ่ม Edit/Delete ถูกย้ายไปอยู่ใต้ปุ่ม Add แล้ว */}
      </div>
    </div>
  );
}
