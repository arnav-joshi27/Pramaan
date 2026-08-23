import { useState } from "react";
import { Building2, SlidersHorizontal, KeyRound, Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PageShell from "../../components/PageShell";

const SECTIONS = [
  { key: "org", label: "Organization", icon: Building2 },
  { key: "prefs", label: "Verification Preferences", icon: SlidersHorizontal },
  { key: "api", label: "API Credentials", icon: KeyRound },
  { key: "notif", label: "Notifications", icon: Bell },
];

export default function VerifierSettings() {
  const { session } = useAuth();
  const [active, setActive] = useState("org");

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Settings</h1>
      <p className="text-slate-400 text-sm mb-8">Manage your organization and verification preferences.</p>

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
          {active === "org" && (
            <div className="space-y-4 max-w-md">
              <div><label className="text-xs text-slate-400 mb-1 block">Name</label><input defaultValue={session.name} disabled className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm opacity-60" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Contact Email</label><input defaultValue={session.email} disabled className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm opacity-60" /></div>
              <p className="text-xs text-slate-500">Profile editing is not yet exposed by the backend API.</p>
            </div>
          )}
          {active === "prefs" && (
            <p className="text-slate-400">There are no configurable verification preferences in this backend — every verification runs the same integrity + status checks.</p>
          )}
          {active === "api" && (
            <p className="text-slate-400">API access uses your JWT bearer token issued at login. There are no separate API keys in this deployment.</p>
          )}
          {active === "notif" && (
            <p className="text-slate-400">Notifications are not implemented by this backend yet.</p>
          )}
        </div>
      </div>
    </PageShell>
  );
}
