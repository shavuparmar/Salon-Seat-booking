import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Barber from "../assets/barberbg.png";
import { Link } from "react-router-dom";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "";

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { username, email, password } = formData;
    if (!username || !email || !password) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Registration failed");
      } else {
        alert("Registration successful. Please login.");
        setFormData({ username: "", email: "", password: "" });
      }
    } catch (error) {
      alert("Network error. Please try again.");
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div
      className="relative w-full min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center px-4"
      style={{ backgroundImage: `url(${Barber})` }}
    >
      <div className="absolute inset-0 bg-black/60"></div>

      <div className="relative z-10 bg-gray-100/10 backdrop-blur-md border border-white/20 shadow-lg rounded-xl p-6 sm:p-10 w-full max-w-md text-white text-center">
        <h1 className="text-3xl sm:text-4xl font-bold mb-8">Register</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Username */}
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Username"
            required
            className="w-full h-14 px-6 text-lg rounded-lg bg-transparent border border-white/30 placeholder-white placeholder-opacity-80 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          {/* Email */}
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email Address"
            required
            className="w-full h-14 px-6 text-lg rounded-lg bg-transparent border border-white/30 placeholder-white placeholder-opacity-80 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="w-full h-14 px-6 pr-14 text-lg rounded-lg bg-transparent border border-white/30 placeholder-white placeholder-opacity-80 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <div
              className="absolute top-1/2 right-4 transform -translate-y-1/2 cursor-pointer text-white/80 hover:text-white transition"
              onClick={() => setShowPassword(!showPassword)}
              role="button"
              tabIndex={0}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setShowPassword(!showPassword);
              }}
            >
              {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`bg-blue-500 hover:bg-blue-600 w-1/2 mx-auto p-3 rounded-lg text-xl font-semibold transition ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <div className="text-white/80 text-base mt-3">
            Already have an account?{" "}
            <Link to={"/login"} className="text-blue-300 underline hover:text-blue-400">
              Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
