import { useState } from "react";
import { Check } from "lucide-react";
import Modal from "../../components/Modal";
import { consentService } from "../../services/consentService";

// Grants a real consent record (POST /api/v1/consents) scoped to this
// specific credential. The verifier is identified by their PRAMAAN user ID —
// the backend has no directory of verifier organizations to pick from.
export default function ShareCredentialModal({ credential, onClose, onShared }) {
  const [verifierUserId, setVerifierUserId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await consentService.createRequest({
        verifierUserId,
        credentialId: credential.credentialId,
        purpose,
      });
      setDone(true);
      onShared?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Manage Access — ${credential.title}`} wide>
      {done ? (
        <div className="text-center py-8">
          <div className="w-14 h-14 rounded-full bg-emerald-400/10 text-emerald-300 flex items-center justify-center mx-auto mb-4"><Check size={24} /></div>
          <h3 className="font-display font-semibold mb-1">Access Granted</h3>
          <p className="text-sm text-slate-400 mb-6">The verifier can now look up and view this credential's verification result.</p>
          <button onClick={onClose} className="btn-primary px-6 py-2.5 text-sm">Done</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-slate-400">
            Grant a verifier consent to access <span className="text-cyan-300">{credential.title}</span>.
          </p>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Verifier User ID</label>
            <input value={verifierUserId} onChange={(e) => setVerifierUserId(e.target.value)} required
              placeholder="UUID of the verifier's PRAMAAN account"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono" />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Purpose</label>
            <input value={purpose} onChange={(e) => setPurpose(e.target.value)} required minLength={2}
              placeholder="e.g. Employer background check"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button disabled={busy} type="submit" className="btn-primary w-full py-3 text-sm">
            {busy ? "Granting…" : "Grant Access"}
          </button>
        </form>
      )}
    </Modal>
  );
}
