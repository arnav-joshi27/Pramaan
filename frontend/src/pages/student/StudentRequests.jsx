import { useEffect, useState } from "react";
import { ShieldOff, Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { consentService } from "../../services/consentService";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";

export default function StudentRequests() {
  const { session } = useAuth();
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [granting, setGranting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const [verifierUserId, setVerifierUserId] = useState("");
  const [credentialId, setCredentialId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const load = () => {
    setLoading(true);
    consentService.getRequestsForStudent().then(setConsents).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [session.id]);

  const submitGrant = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await consentService.createRequest({
        verifierUserId,
        credentialId: credentialId || undefined,
        purpose,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      });
      setGranting(false);
      setVerifierUserId(""); setCredentialId(""); setPurpose(""); setExpiresAt("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const revoke = async (id) => {
    setBusyId(id);
    try {
      await consentService.revoke(id);
      load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">Consent Management</h1>
          <p className="text-slate-400 text-sm">
            Grant a specific verifier (by their PRAMAAN account) permission to view a credential, and revoke it any time.
          </p>
        </div>
        <button onClick={() => setGranting(true)} className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5">
          <Plus size={15} /> Grant Consent
        </button>
      </div>

      <div className="space-y-4">
        {loading && <p className="text-sm text-slate-500">Loading…</p>}
        {!loading && consents.map((c) => (
          <div key={c.id} className="glass-card p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold">{c.purpose}</h3>
              <p className="text-xs text-slate-500 mb-2">
                Verifier: <span className="font-mono">{c.verifier_user_id}</span>
                {c.credential_id ? <> · Credential <span className="font-mono">{c.credential_id}</span></> : " · All credentials"}
              </p>
              <p className="text-[11px] text-slate-500">Granted {c.granted_at?.slice(0, 10)}{c.expires_at ? ` · Expires ${c.expires_at.slice(0, 10)}` : ""}</p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={c.status} />
              {c.status === "ACTIVE" && (
                <button disabled={busyId === c.id} onClick={() => revoke(c.id)} className="btn-outline px-4 py-2 text-sm inline-flex items-center gap-1.5">
                  <ShieldOff size={14} /> Revoke
                </button>
              )}
            </div>
          </div>
        ))}
        {!loading && consents.length === 0 && <p className="text-sm text-slate-500">No consent grants yet.</p>}
      </div>

      {granting && (
        <Modal open onClose={() => setGranting(false)} title="Grant Verifier Access">
          <form onSubmit={submitGrant} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Verifier User ID</label>
              <input value={verifierUserId} onChange={(e) => setVerifierUserId(e.target.value)} required
                placeholder="UUID of the verifier's PRAMAAN account"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Credential ID (optional)</label>
              <input value={credentialId} onChange={(e) => setCredentialId(e.target.value)}
                placeholder="Leave blank to cover all your credentials"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Purpose</label>
              <input value={purpose} onChange={(e) => setPurpose(e.target.value)} required minLength={2}
                placeholder="e.g. Graduate school admissions check"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Expires (optional)</label>
              <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" />
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button type="submit" className="btn-primary w-full py-3 text-sm">Grant Access</button>
          </form>
        </Modal>
      )}
    </PageShell>
  );
}
