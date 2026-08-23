import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, Building2, ScanLine, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";

const ROLE_HINTS = [
  { key: "student", label: "Student", icon: GraduationCap },
  { key: "university", label: "Institution", icon: Building2 },
  { key: "verifier", label: "Verifier", icon: ScanLine },
];

const HOME_PATH = { student: "/student/dashboard", university: "/university/dashboard", verifier: "/verifier/portal", admin: "/" };
const ROLE_LABEL = { student: "Student", university: "Institution", verifier: "Verifier", admin: "Admin" };

export default function Login() {
  const [roleHint, setRoleHint] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("login"); // login | register
  const [fullName, setFullName] = useState("");
  const { login, registerStudent, logout } = useAuth();
  const navigate = useNavigate();

  const goHome = (s) => navigate(HOME_PATH[s.role] || "/");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const s = mode === "login"
        ? await login(email, password)
        : await registerStudent({ email, password, full_name: fullName });

      // The backend — via GET /auth/me — is the single source of truth for
      // the account's role. The portal tab the user clicked is only a UI
      // hint; if it doesn't match the account's real role, deny entry to
      // that portal rather than silently redirecting them somewhere else.
      if (s.role !== roleHint) {
        logout();
        setError(`This account does not have access to the ${ROLE_LABEL[roleHint]} portal.`);
        return;
      }
      goHome(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid-bg flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="glass w-full max-w-md p-8"
      >
        <div className="flex justify-center mb-6"><Logo size={40} textClass="text-xl" /></div>
        <p className="text-center text-[11px] tracking-[0.2em] text-cyan-300/80 font-semibold mb-2">PRAMAAN LOGIN</p>
        <h1 className="font-display text-xl font-semibold text-center mb-1">
          {mode === "login" ? `${ROLE_LABEL[roleHint]} Portal` : "Create a student account"}
        </h1>
        <p className="text-sm text-slate-400 text-center mb-6">
          {mode === "login" ? "Sign in to your PRAMAAN account" : "Public registration creates a student account"}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-6">
          {ROLE_HINTS.map((r) => (
            <button
              type="button"
              key={r.key}
              onClick={() => { setRoleHint(r.key); if (r.key !== "student") setMode("login"); setError(""); }}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-medium transition-colors ${
                roleHint === r.key ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300" : "border-white/10 text-slate-400 hover:border-white/20"
              }`}
            >
              <r.icon size={18} />
              {r.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 text-center -mt-4 mb-5">
          Your role is determined by your account on the server — this just tailors where we send you after signing in.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Full Name</label>
              <input
                value={fullName} onChange={(e) => setFullName(e.target.value)} required
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm"
              />
            </div>
          )}
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Email</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Password</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button disabled={loading} type="submit" className="btn-primary w-full py-3 text-sm inline-flex items-center justify-center gap-2">
            <Sparkles size={15} />
            {loading ? "Authenticating..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p className="text-[11px] text-slate-500 text-center mt-5">
          {mode === "login" ? (
            roleHint === "student" && (
              <>Student? <button className="text-cyan-300" onClick={() => setMode("register")}>Create an account</button></>
            )
          ) : (
            <>Already have an account? <button className="text-cyan-300" onClick={() => setMode("login")}>Sign in</button></>
          )}
        </p>
        {roleHint !== "student" && mode === "login" && (
          <p className="text-[11px] text-slate-500 text-center mt-2">
            {ROLE_LABEL[roleHint]} accounts are provisioned by a system administrator.
          </p>
        )}
      </motion.div>
    </div>
  );
}
