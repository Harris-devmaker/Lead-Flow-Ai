import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api";
import signupBg from "../../assets/signup.jpg";

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", { name, email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Registration failed. Please try again with a different email.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-950 flex items-center justify-center overflow-hidden relative">
      {/* Background image layer */}
      <div
        className="absolute inset-0 bg-center bg-cover opacity-30"
        style={{ backgroundImage: `url(${signupBg})` }}
      />
      {/* Blur overlay */}
      <div className="absolute inset-0 backdrop-blur-xl bg-gray-900/60" />

      {/* Frosted Glass Form Container */}
      <div className="relative z-10 max-w-md w-full p-8 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-xl mx-4">
        {/* Header */}
        <h1 className="text-4xl font-bold text-white text-center mb-6 tracking-wide">
          Create Account
        </h1>

        {/* Form */}
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter your full name"
            className="px-5 py-3 rounded-2xl bg-white/25 text-white placeholder-gray-200 focus:bg-white/40 focus:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Enter your email"
            className="px-5 py-3 rounded-2xl bg-white/25 text-white placeholder-gray-200 focus:bg-white/40 focus:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Create a password"
            className="px-5 py-3 rounded-2xl bg-white/25 text-white placeholder-gray-200 focus:bg-white/40 focus:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          {error && (
            <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-lg font-semibold text-gray-900 bg-white rounded-2xl hover:bg-gray-100 transition shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        {/* Footer Text */}
        <p className="mt-6 text-center text-gray-300 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-white font-semibold underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
