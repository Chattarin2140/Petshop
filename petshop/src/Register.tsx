import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  // Validation function
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!username.trim()) {
      newErrors.username = "Username is required";
    } else if (username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost/petshop_api/register.php",
        { username, email, password },
        { withCredentials: true }
      );

      if (res.data.status === "success") {
        setShowSuccess(true);
        setTimeout(() => navigate("/login"), 1800);
      } else if (res.data.message) {
        setErrors({ submit: res.data.message });
      } else {
        setErrors({ submit: res.data.status || "Registration failed" });
      }
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.status === "email_exists") {
        setErrors({ submit: "อีเมลนี้ถูกใช้งานแล้ว" });
      } else if (data?.message) {
        setErrors({ submit: data.message });
      } else {
        setErrors({ submit: "Registration failed" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center mt-20 px-4">
      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl px-10 py-8 flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-9 h-9 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-gray-800">สมัครสมาชิกสำเร็จ!</p>
            <p className="text-sm text-gray-400">กำลังพาคุณไป...</p>
          </div>
        </div>
      )}
      <h2 className="text-2xl font-bold mb-4">Register</h2>

      {errors.submit && (
        <div className="bg-red-50 text-red-600 p-3 rounded mb-4 w-full max-w-xs text-center">
          {errors.submit}
        </div>
      )}

      <div className="w-full max-w-xs">
        <input
          className={`w-full border p-2 mb-2 rounded ${
            errors.username ? "border-red-500" : "border-gray-300"
          }`}
          placeholder="Username"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (errors.username) setErrors({ ...errors, username: "" });
          }}
        />
        {errors.username && (
          <p className="text-red-500 text-sm mb-3">{errors.username}</p>
        )}

        <input
          className={`w-full border p-2 mb-2 rounded ${
            errors.email ? "border-red-500" : "border-gray-300"
          }`}
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({ ...errors, email: "" });
          }}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mb-3">{errors.email}</p>
        )}

        <input
          type="password"
          className={`w-full border p-2 mb-2 rounded ${
            errors.password ? "border-red-500" : "border-gray-300"
          }`}
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors({ ...errors, password: "" });
          }}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mb-3">{errors.password}</p>
        )}

        <button
          onClick={handleRegister}
          disabled={loading}
          className={`w-full bg-orange-500 text-white px-4 py-2 rounded font-medium transition ${
            loading ? "opacity-50 cursor-not-allowed" : "hover:bg-orange-600"
          }`}
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </div>
    </div>
  );
}

export default Register;