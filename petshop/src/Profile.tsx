import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "./UserContext";

type OrderItem = { title: string; quantity: number; price: number };
type OrderSummary = { id: number; total: number; created_at: string; items: OrderItem[]; shipping_address?: string };
type Address = { id: number; name: string; phone: string; address: string; province: string; postal_code: string; is_default: boolean };

const emptyAddrForm = { name: "", phone: "", address: "", province: "", postal_code: "", is_default: false };

function Profile() {
  const { user, refreshUser, isLoading } = useUser();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [formUsername, setFormUsername] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  // Address state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddrModal, setShowAddrModal] = useState(false);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);
  const [addrForm, setAddrForm] = useState(emptyAddrForm);
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user === null) {
      navigate("/login");
    }
  }, [user, isLoading, navigate]);

  useEffect(() => {
    if (user) {
      setFormUsername(user.username);
      setFormEmail(user.email ?? "");
      fetchOrders();
      fetchAddresses();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await fetch("http://localhost/petshop_api/get_user_orders.php", {
        credentials: "include",
      });
      const data = await res.json();
      if (data.status === "success") {
        setOrders(
          (data.orders || []).map((o: any) => ({
            id: Number(o.id),
            total: Number(o.total),
            created_at: o.created_at,
            shipping_address: o.shipping_address || "",
            items: (o.items || []).map((it: any) => ({
              title: String(it.title),
              quantity: Number(it.quantity),
              price: Number(it.price),
            })),
          }))
        );
      }
    } catch (e) {
      console.error("Failed to load orders", e);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await fetch("http://localhost/petshop_api/get_addresses.php", { credentials: "include" });
      const data = await res.json();
      if (data.status === "success") setAddresses(data.addresses || []);
    } catch (e) {
      console.error("Failed to load addresses", e);
    }
  };

  const openAddModal = () => {
    setEditingAddr(null);
    setAddrForm(emptyAddrForm);
    setAddrError(null);
    setShowAddrModal(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingAddr(addr);
    setAddrForm({ name: addr.name, phone: addr.phone, address: addr.address, province: addr.province, postal_code: addr.postal_code, is_default: addr.is_default });
    setAddrError(null);
    setShowAddrModal(true);
  };

  const handleSaveAddress = async () => {
    if (!addrForm.name.trim() || !addrForm.phone.trim() || !addrForm.address.trim() || !addrForm.province.trim() || !addrForm.postal_code.trim()) {
      setAddrError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    setAddrSaving(true);
    setAddrError(null);
    try {
      const res = await fetch("http://localhost/petshop_api/save_address.php", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingAddr ? { ...addrForm, id: editingAddr.id } : addrForm),
      });
      const data = await res.json();
      if (data.status === "success") {
        setShowAddrModal(false);
        fetchAddresses();
      } else {
        setAddrError(data.message || "เกิดข้อผิดพลาด");
      }
    } catch {
      setAddrError("เกิดข้อผิดพลาด");
    } finally {
      setAddrSaving(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!confirm("ต้องการลบที่อยู่นี้?")) return;
    try {
      await fetch("http://localhost/petshop_api/delete_address.php", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchAddresses();
    } catch (e) {
      console.error("Delete address failed", e);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUsername.trim() || !formEmail.trim()) return;
    setSavingProfile(true);
    setProfileMessage(null);
    try {
      const res = await fetch("http://localhost/petshop_api/update_profile.php", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formUsername.trim(),
          email: formEmail.trim(),
          current_password: currentPassword,
          new_password: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setProfileMessage("Profile updated successfully");
        setCurrentPassword("");
        setNewPassword("");
        await refreshUser();
      } else {
        setProfileMessage(data.message || "Failed to update profile");
      }
    } catch (err: any) {
      console.error("Update profile error", err);
      setProfileMessage(err.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center">
        <div className="text-center text-gray-600">⏳ Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-pink-600 bg-clip-text text-transparent mb-2">
            👤 Profile
          </h1>
          <p className="text-gray-600">Welcome to your pet shop profile</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-8 transform hover:shadow-3xl transition-all duration-300">
          <div className="bg-gradient-to-r from-purple-500 via-blue-500 to-pink-500 h-32"></div>
          
          <div className="px-8 py-8 -mt-16 relative">
            {/* User Avatar */}
            <div className="flex justify-center mb-6">
              <div className="w-32 h-32 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-6xl shadow-xl border-4 border-white">
                🐾
              </div>
            </div>

            {/* User Info */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {user.username}
              </h2>
              <p className="text-gray-600 mb-4">Welcome to KK Shop</p>
              <div className="inline-block">
                <span className={`px-6 py-2 rounded-full font-bold text-white text-sm transition-all ${
                  user.role === "admin" 
                    ? "bg-gradient-to-r from-orange-500 to-red-500" 
                    : "bg-gradient-to-r from-blue-500 to-cyan-500"
                }`}>
                  {user.role === "admin" ? "👨‍💼 Admin" : "👤 Customer"}
                </span>
              </div>
            </div>

            {/* User Stats */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-gray-200">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-2">🛍️</div>
                <p className="text-gray-600 text-sm">Orders</p>
                <p className="text-2xl font-bold text-gray-800">{orders.length}</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-500 mb-2">⭐</div>
                <p className="text-gray-600 text-sm">Points</p>
                <p className="text-2xl font-bold text-gray-800">-</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-500 mb-2">🎁</div>
                <p className="text-gray-600 text-sm">Rewards</p>
                <p className="text-2xl font-bold text-gray-800">-</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order History */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>📦</span> Order History
          </h3>
          {loadingOrders ? (
            <p className="text-gray-500 text-sm">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-gray-500 text-sm">No orders yet.</p>
          ) : (
            <ul className="space-y-3">
              {orders.map((o) => (
                <li key={o.id} className="border border-gray-100 rounded-lg px-4 py-3 bg-gray-50">
                  <div className="flex justify-between items-center mb-1">
                    <div>
                      <p className="font-semibold text-gray-800">Order #{o.id}</p>
                      <p className="text-xs text-gray-500">{new Date(o.created_at).toLocaleString()}</p>
                    </div>
                    <div className="font-bold text-orange-600">฿{o.total.toFixed(2)}</div>
                  </div>                    {o.shipping_address && (
                      <p className="text-xs text-gray-500 mt-1">📍 {o.shipping_address}</p>
                    )}                  {o.items && o.items.length > 0 && (
                    <ul className="mt-1 text-xs text-gray-600 space-y-0.5">
                      {o.items.map((it, idx) => (
                        <li key={idx}>
                          {it.quantity}× {it.title}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Address Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span>📍</span> ที่อยู่จัดส่ง
            </h3>
            <button
              onClick={openAddModal}
              className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              + เพิ่มที่อยู่
            </button>
          </div>
          {addresses.length === 0 ? (
            <p className="text-gray-400 text-sm">ยังไม่มีที่อยู่จัดส่ง</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div key={addr.id} className={`border rounded-xl p-4 relative ${addr.is_default ? "border-orange-400 bg-orange-50" : "border-gray-200 bg-gray-50"}` }>
                  {addr.is_default && (
                    <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">ค่าเริ่มต้น</span>
                  )}
                  <p className="font-semibold text-gray-800">{addr.name} <span className="text-gray-500 font-normal">| {addr.phone}</span></p>
                  <p className="text-sm text-gray-600 mt-1">{addr.address}</p>
                  <p className="text-sm text-gray-500">{addr.province} {addr.postal_code}</p>
                  <div className="flex gap-3 mt-3">
                    <button onClick={() => openEditModal(addr)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">แก้ไข</button>
                    <button onClick={() => handleDeleteAddress(addr.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">ลบ</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info + Edit Section */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>ℹ️</span> Account Information
          </h3>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200">
              <span className="text-gray-600">Username:</span>
              <span className="font-semibold text-gray-800">{user.username}</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-gray-200">
              <span className="text-gray-600">Email:</span>
              <span className="font-semibold text-gray-800">{user.email ?? "-"}</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-gray-200">
              <span className="text-gray-600">Account Type:</span>
              <span className="font-semibold text-gray-800">{user.role === "admin" ? "Admin Account" : "Customer Account"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Status:</span>
              <span className="font-semibold text-green-600">✅ Active</span>
            </div>
          </div>

          <h4 className="text-md font-semibold text-gray-800 mb-3">Edit Profile</h4>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Username</label>
              <input
                type="text"
                value={formUsername}
                onChange={(e) => setFormUsername(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">New Password (optional)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
              </div>
            </div>
            {profileMessage && (
              <p className="text-sm mt-1 text-center text-gray-700">{profileMessage}</p>
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="mt-2 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 disabled:bg-gray-400"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>

      {/* Address Modal */}
      {showAddrModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-5">
              {editingAddr ? "✏️ แก้ไขที่อยู่" : "📍 เพิ่มที่อยู่ใหม่"}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">ชื่อผู้รับ</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={addrForm.name}
                  onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
                  placeholder="ชื่อ-นามสกุล"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">เบอร์โทรศัพท์</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  placeholder="0XX-XXX-XXXX"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">ที่อยู่</label>
                <textarea
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                  rows={3}
                  value={addrForm.address}
                  onChange={(e) => setAddrForm({ ...addrForm, address: e.target.value })}
                  placeholder="บ้านเลขที่ / หมู่ / ซอย / ถนน / แขวง / เขต"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">จังหวัด</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={addrForm.province}
                    onChange={(e) => setAddrForm({ ...addrForm, province: e.target.value })}
                    placeholder="จังหวัด"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">รหัสไปรษณีย์</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={addrForm.postal_code}
                    onChange={(e) => setAddrForm({ ...addrForm, postal_code: e.target.value })}
                    placeholder="10000"
                    maxLength={5}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={addrForm.is_default}
                  onChange={(e) => setAddrForm({ ...addrForm, is_default: e.target.checked })}
                  className="w-4 h-4 accent-orange-500"
                />
                <span className="text-sm text-gray-700">ตั้งเป็นที่อยู่ค่าเริ่มต้น</span>
              </label>
              {addrError && <p className="text-red-500 text-sm">{addrError}</p>}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddrModal(false)}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSaveAddress}
                disabled={addrSaving}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-semibold transition disabled:opacity-50"
              >
                {addrSaving ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;