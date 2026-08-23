import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Clock, ShieldCheck, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { credentialService } from "../../services/credentialService";
import { consentService } from "../../services/consentService";
import PageShell from "../../components/PageShell";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import BlockchainVisual from "../../components/BlockchainVisual";

export default function StudentDashboard() {
  const { session } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    credentialService.getAll().then(setCredentials).catch(() => setCredentials([]));
    consentService.getRequestsForStudent().then(setRequests).catch(() => setRequests([]));
  }, [session.id]);

  const activeConsents = requests.filter((r) => r.status === "ACTIVE").length;

  return (
    <PageShell>
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 glass-card p-8">
          <h1 className="font-display text-2xl font-bold mb-1">
            Welcome back, <span className="text-cyan-300">{session.name.split(" ")[0]}</span>
          </h1>
          <p className="text-slate-400 text-sm mb-6">You own your credentials. You control who can access them.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/student/credentials" className="btn-primary px-5 py-2.5 text-sm">View Credentials</Link>
            <Link to="/student/requests" className="btn-outline px-5 py-2.5 text-sm">Manage Consent</Link>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center justify-center">
          <BlockchainVisual compact />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <StatCard icon={GraduationCap} label="Credentials Owned" value={credentials.length} tone="cyan" />
        <StatCard icon={Clock} label="Active Consents" value={activeConsents} tone="amber" />
        <StatCard icon={ShieldCheck} label="Active Credentials" value={credentials.filter((c) => c.status === "ACTIVE").length} tone="green" />
        <StatCard icon={Lock} label="Revoked / Suspended" value={credentials.filter((c) => c.status !== "ACTIVE").length} tone="violet" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold">My Credentials</h2>
            <Link to="/student/credentials" className="text-xs text-cyan-300">View all</Link>
          </div>
          <div className="space-y-3">
            {credentials.map((c) => (
              <div key={c.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                <div>
                  <div className="text-sm font-medium">{c.title}</div>
                  <div className="text-xs text-slate-400">{c.institution}</div>
                </div>
                <div className="text-right">
                  <StatusBadge status={c.status} />
                  <div className="text-[11px] text-slate-500 mt-1">Issued {c.issueDate}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold mb-4">Active Consents</h2>
          {requests.filter((r) => r.status === "ACTIVE").length === 0 && (
            <p className="text-xs text-slate-500">You haven't granted any verifiers access yet.</p>
          )}
          <div className="space-y-3">
            {requests.filter((r) => r.status === "ACTIVE").slice(0, 5).map((r) => (
              <div key={r.id} className="bg-white/5 rounded-xl px-4 py-3">
                <div className="text-sm font-medium">{r.purpose}</div>
                <div className="text-xs text-slate-500 mb-2">Granted {r.granted_at?.slice(0, 10)}</div>
                <Link to="/student/requests" className="text-xs text-cyan-300">Manage →</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
