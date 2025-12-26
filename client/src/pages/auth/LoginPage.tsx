import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Login failed. Check your credentials.";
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
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1523580494862-8bffe61f6f61?auto=format&fit=crop&w=1600&q=80')` }}
      />
      {/* Blur overlay */}
      <div className="absolute inset-0 backdrop-blur-xl bg-gray-900/60" />

      {/* Frosted Glass Form Container */}
      <div className="relative z-10 max-w-md w-full p-8 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-xl mx-4">
        {/* Header */}
        <h1 className="text-4xl font-bold text-white text-center mb-6 tracking-wide">
          Welcome Back
        </h1>

        {/* Form */}
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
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
            placeholder="Enter your password"
            className="px-5 py-3 rounded-2xl bg-white/25 text-white placeholder-gray-200 focus:bg-white/40 focus:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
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
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Footer Text */}
        <p className="mt-6 text-center text-gray-300 text-sm">
          New here?{" "}
          <Link to="/register" className="text-white font-semibold underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
