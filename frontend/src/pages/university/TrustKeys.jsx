import { useAuth } from "../../context/AuthContext";
import { Landmark, ShieldOff } from "lucide-react";
import PageShell from "../../components/PageShell";

// Real institution identity (name/code/type/address from the backend).
// The current backend does not implement a DID / signing-key trust
// registry — that's shown honestly here rather than simulated.
export default function TrustKeys() {
  const { session } = useAuth();
  const inst = session.institution;

  if (!inst) {
    return (
      <PageShell className="max-w-3xl">
        <p className="text-slate-400">Institution profile unavailable.</p>
      </PageShell>
    );
  }

  return (
    <PageShell className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold mb-1">Trust & Identity</h1>
      <p className="text-slate-400 text-sm mb-8">Your institution's identity as registered with PRAMAAN.</p>

      <div className="glass-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-cyan-400/10 text-cyan-300 flex items-center justify-center"><Landmark size={22} /></div>
          <div>
            <h2 className="font-display font-semibold">{inst.name}</h2>
            <span className={`badge mt-1 ${inst.is_active ? "status-active" : "status-revoked"}`}>{inst.is_active ? "Active" : "Inactive"}</span>
          </div>
        </div>

        <dl className="grid sm:grid-cols-2 gap-5 text-sm mb-6">
          <div><dt className="text-slate-500 text-xs mb-1">Institution Code</dt><dd className="font-mono text-xs">{inst.code}</dd></div>
          <div><dt className="text-slate-500 text-xs mb-1">Type</dt><dd>{inst.institution_type}</dd></div>
          <div className="sm:col-span-2"><dt className="text-slate-500 text-xs mb-1">Address</dt><dd>{inst.address}</dd></div>
        </dl>

        <div className="flex items-start gap-3 bg-white/5 rounded-xl p-4 text-xs text-slate-400">
          <ShieldOff size={16} className="text-slate-500 shrink-0 mt-0.5" />
          <p>
            A blockchain / DID-based trust registry and signing-key rotation are not part of this backend deployment
            (see the Blockchain Integrity panel on any credential's detail page — it reports "NOT_CONFIGURED"
            truthfully rather than a simulated key). Credential integrity is currently guaranteed by a server-side
            SHA-256 hash recorded at issuance.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
