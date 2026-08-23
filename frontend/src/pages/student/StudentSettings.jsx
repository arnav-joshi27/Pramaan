import { useState } from "react";
import { User, Lock, Smartphone, ShieldCheck, History, Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import PageShell from "../../components/PageShell";

const SECTIONS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "privacy", label: "Privacy", icon: Lock },
  { key: "devices", label: "Connected Devices", icon: Smartphone },
  { key: "security", label: "Wallet Security", icon: ShieldCheck },
  { key: "consent", label: "Consent History", icon: History },
  { key: "notifications", label: "Notifications", icon: Bell },
];

export default function StudentSettings() {
  const { session } = useAuth();
  const [active, setActive] = useState("profile");

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Settings</h1>
      <p className="text-slate-400 text-sm mb-8">Manage your profile, privacy and wallet preferences.</p>

      <div className="grid lg:grid-cols-[220px_1fr] gap-6">
        <nav className="space-y-1">
          {SECTIONS.map((s) => (
            <button key={s.key} onClick={() => setActive(s.key)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left ${active === s.key ? "bg-cyan-400/10 text-cyan-300" : "text-slate-400 hover:bg-white/5"}`}>
              <s.icon size={16} /> {s.label}
            </button>
          ))}
        </nav>

        <div className="glass-card p-8">
          {active === "profile" && (
            <div className="space-y-4 max-w-md">
              <div><label className="text-xs text-slate-400 mb-1 block">Full Name</label><input defaultValue={session.name} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Email</label><input defaultValue={session.email} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Institution</label><input defaultValue={session.institution?.name || "—"} disabled className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm opacity-60" /></div>
              <p className="text-xs text-slate-500">Profile editing is not yet exposed by the backend API.</p>
            </div>
          )}
          {active === "privacy" && (
            <div className="space-y-3 max-w-md text-sm">
              <label className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>Allow verifiers to see when I've viewed a request</span><input type="checkbox" defaultChecked className="accent-cyan-400" /></label>
              <label className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>Require explicit approval for every field request</span><input type="checkbox" defaultChecked className="accent-cyan-400" /></label>
              <label className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>Share anonymized usage analytics</span><input type="checkbox" className="accent-cyan-400" /></label>
            </div>
          )}
          {active === "devices" && (
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>Chrome on macOS — this device</span><span className="badge status-active">Active</span></div>
              <div className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>PRAMAAN Mobile — iOS</span><span className="badge status-active">Active</span></div>
            </div>
          )}
          {active === "security" && (
            <div className="space-y-3 max-w-md text-sm">
              <p className="text-slate-400">Your account is protected by a JWT-based session issued by the PRAMAAN backend. Key-based wallet security is not part of this deployment.</p>
            </div>
          )}
          {active === "consent" && (
            <p className="text-sm text-slate-400">Full consent history is available on the <span className="text-cyan-300">Activity</span> page.</p>
          )}
          {active === "notifications" && (
            <div className="space-y-3 max-w-md text-sm">
              <label className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>New verification requests</span><input type="checkbox" defaultChecked className="accent-cyan-400" /></label>
              <label className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3"><span>Credential status changes</span><input type="checkbox" defaultChecked className="accent-cyan-400" /></label>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
