import React, { useState, useContext } from "react";
import { AuthContext } from "../Context/AuthProvider";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

const Login = () => {
  const { signInViaEmail, viaGoogle, loading } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  

  const handleLogin = async () => {
    if (!email || !pass) {
      toast.error("Please enter email and password");
      return;
    }
    try {
      await signInViaEmail(email, pass);
      toast.success("🎉 Logged in successfully!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Login failed");
    }
  };





  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      await viaGoogle();
      toast.success("🎉 Signed in with Google!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to sign in with Google");
    } finally {
      setGoogleLoading(false);
    }
  };

  

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-red-200 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 transform hover:scale-105 transition-transform duration-300">
        <div className="flex justify-center mb-6">
          <img
            src="https://res.cloudinary.com/deymewscv/image/upload/v1760354941/BCO.89aab991-d4de-47da-956e-72b68e0475d4_ka1y1l.png"
            alt="spark Stores Logo"
            className="w-24 h-24 object-contain"
          />
        </div>

        <h2 className="text-3xl font-extrabold text-gray-700 mb-6 text-center">
          Welcome Back
        </h2>

        <div className="flex flex-col gap-5">
          <input
            type="email"
            placeholder="Email"
            className="border p-3 rounded-2xl focus:ring-2 focus:ring-red-400 focus:outline-none shadow-sm transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="border p-3 rounded-2xl focus:ring-2 focus:ring-red-400 focus:outline-none shadow-sm transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            onClick={handleLogin}
            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-2xl shadow-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </div>

        <div className="flex items-center justify-center my-4">
          <span className="border-b w-1/4 border-gray-300"></span>
          <span className="mx-2 text-gray-400">OR</span>
          <span className="border-b w-1/4 border-gray-300"></span>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-3 border py-3 rounded-2xl hover:bg-gray-100 transition duration-300 shadow-sm"
        >
          <img
            src="https://res.cloudinary.com/deymewscv/image/upload/v1760518991/google-logo-png-icon-free-download-SUF63j_l4nq2t.png"
            alt="Google"
            className="w-6 h-6"
          />
          {googleLoading ? "Signing in..." : "Continue with Google"}
        </button>

        <p className="text-center mt-6 text-gray-500">
          Don't have an account?{" "}
          <Link to="/signup" className="text-red-500 font-semibold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
