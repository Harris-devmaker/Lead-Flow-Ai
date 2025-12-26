import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import dashboardBg from "../../assets/dashboard.jpg";

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const navItems = [
    { path: "/", label: "Leads", exact: true },
    { path: "/analytics", label: "Analytics", exact: false },
  ];

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-950 overflow-hidden relative flex">
      {/* Background image layer */}
      <div
        className="absolute inset-0 bg-center bg-cover opacity-20"
        style={{ backgroundImage: `url(${dashboardBg})` }}
      />
      {/* Blur overlay */}
      <div className="absolute inset-0 backdrop-blur-xl bg-gray-900/70" />

      {/* Sidebar - Frosted Glass */}
      <aside className="relative z-10 w-64 flex flex-col p-6 bg-white/5 backdrop-blur-2xl border-r border-white/10">
        {/* Logo */}
        <div className="text-2xl font-bold text-white tracking-wide mb-8">
          LeadFlow AI
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-3 rounded-xl transition font-medium ${isActive
                    ? "bg-white/20 text-white"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="mt-auto px-4 py-3 rounded-xl bg-white/10 text-gray-300 hover:bg-red-500/20 hover:text-red-300 transition font-medium border border-white/10"
        >
          Logout
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 overflow-auto p-6">
        <div className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 min-h-full p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
