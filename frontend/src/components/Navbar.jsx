import { Link, NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { Bell, User, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

const PUBLIC_LINKS = [
  { to: "/", label: "Home" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/features", label: "Features" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const ROLE_LINKS = {
  student: [
    { to: "/student/dashboard", label: "Dashboard" },
    { to: "/student/credentials", label: "My Credentials" },
    { to: "/student/requests", label: "Requests" },
    { to: "/student/activity", label: "Activity" },
    { to: "/student/wallet", label: "Wallet" },
    { to: "/student/settings", label: "Settings" },
  ],
  university: [
    { to: "/university/dashboard", label: "Dashboard" },
    { to: "/university/students", label: "Students" },
    { to: "/university/credentials", label: "Credentials" },
    { to: "/university/issue", label: "Issue Credential" },
    { to: "/university/trust", label: "Trust & Keys" },
    { to: "/university/audit", label: "Audit Logs" },
    { to: "/university/settings", label: "Settings" },
  ],
  verifier: [
    { to: "/verifier/portal", label: "Verification Portal" },
    { to: "/verifier/history", label: "History" },
    { to: "/verifier/settings", label: "Settings" },
  ],
};

export default function Navbar() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = session ? ROLE_LINKS[session.role] : PUBLIC_LINKS;
  const homePath = session ? `/${session.role}/${session.role === "verifier" ? "portal" : "dashboard"}` : "/";

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 glass !rounded-none border-x-0 border-t-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to={homePath} className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "text-cyan-300 bg-cyan-400/10" : "text-slate-300 hover:text-white hover:bg-white/5"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {session ? (
            <>
              <button aria-label="Notifications" className="p-2 rounded-lg hover:bg-white/5 text-slate-300">
                <Bell size={18} />
              </button>
              <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
                  <User size={16} className="text-black" />
                </div>
                <div className="text-sm leading-tight">
                  <div className="font-medium">{session.name}</div>
                  <div className="text-xs text-slate-400 capitalize">{session.role}</div>
                </div>
                <button onClick={handleLogout} aria-label="Log out" className="ml-2 p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-red-400">
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline px-4 py-2 text-sm font-medium">Login</Link>
              <Link to="/login" className="btn-primary px-4 py-2 text-sm">Get Started</Link>
            </>
          )}
        </div>

        <button className="lg:hidden p-2 text-slate-300" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle menu">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 px-4 py-3 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium ${isActive ? "text-cyan-300 bg-cyan-400/10" : "text-slate-300"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {session ? (
            <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-400">
              Log out
            </button>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-cyan-300">
              Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
