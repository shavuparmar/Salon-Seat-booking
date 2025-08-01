import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Barber from "../assets/barberbg.png";

export default function ForgotPassword() {
    const [showPassword, setShowPassword] = useState(false);


    return (
        <div
            className="relative w-full min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center px-4"
            style={{ backgroundImage: `url(${Barber})` }}
        >
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black/60"></div>

            {/* Form Container */}
            <div className="relative z-10 bg-gray-100/10 backdrop-blur-md border border-white/20 shadow-lg rounded-xl p-6 sm:p-10 w-full max-w-md text-white text-center">
                <h1 className="text-3xl sm:text-4xl font-bold mb-8">Login</h1>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {/* Username */}
                    <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        autoComplete="username"
                        placeholder="Username"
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
                            autoComplete="current-password"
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
                        className="bg-blue-500 hover:bg-blue-600 w-1/2 mx-auto p-3 rounded-lg text-xl font-semibold transition"
                    >
                        Sign In
                    </button>

                    {/* Footer Link */}
                    <div className="text-white/80 text-base mt-3">
                        Don't have an account?{" "}
                        <a href="#" className="text-blue-300 underline hover:text-blue-400">
                            Sign Up
                        </a>
                    </div>
                </form>
            </div>
        </div>
    );
}
