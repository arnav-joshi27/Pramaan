import { useState } from "react";
import { Building2, Fingerprint, Lock, KeyRound, Code2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PageShell from "../../components/PageShell";

const SECTIONS = [
  { key: "profile", label: "Institution Profile", icon: Building2 },
  { key: "identity", label: "Issuer Identity", icon: Fingerprint },
  { key: "security", label: "Security", icon: Lock },
  { key: "keys", label: "Key Management", icon: KeyRound },
  { key: "api", label: "API Settings", icon: Code2 },
];

export default function UniversitySettings() {
  const { session } = useAuth();
  const [active, setActive] = useState("profile");

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Settings</h1>
      <p className="text-slate-400 text-sm mb-8">Manage your institution's profile and platform configuration.</p>

      <div className="grid lg:grid-cols-[220px_1fr] gap-6">
        <nav className="space-y-1">
          {SECTIONS.map((s) => (
            <button key={s.key} onClick={() => setActive(s.key)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left ${active === s.key ? "bg-cyan-400/10 text-cyan-300" : "text-slate-400 hover:bg-white/5"}`}>
              <s.icon size={16} /> {s.label}
            </button>
          ))}
        </nav>
        <div className="glass-card p-8 text-sm">
          {active === "profile" && (
            <div className="space-y-4 max-w-md">
              <div><label className="text-xs text-slate-400 mb-1 block">Institution Name</label><input defaultValue={session.institution?.name} disabled className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm opacity-60" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Institution Code</label><input defaultValue={session.institution?.code} disabled className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm opacity-60" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Admin Email</label><input defaultValue={session.email} disabled className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm opacity-60" /></div>
              <p className="text-xs text-slate-500">Institution profile editing is not yet exposed by the backend API from this screen.</p>
            </div>
          )}
          {active === "identity" && <p className="text-slate-400">See the <span className="text-cyan-300">Trust &amp; Identity</span> page for your institution's registered identity.</p>}
          {active === "security" && (
            <p className="text-slate-400">Account security (password, sessions) is managed via the backend's authentication endpoints; there is no additional 2FA configuration in this deployment.</p>
          )}
          {active === "keys" && <p className="text-slate-400">This backend does not implement signing-key management — see Trust &amp; Identity for details.</p>}
          {active === "api" && (
            <p className="text-slate-400">API access uses the same JWT bearer token issued at login (see the Authorization header sent with every request). There are no separate API keys in this deployment.</p>
          )}
        </div>
      </div>
    </PageShell>
  );
}
