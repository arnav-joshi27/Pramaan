import { useEffect, useState } from "react";
import { consentService } from "../../services/consentService";
import { Link } from "react-router-dom";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";

// The backend does not maintain a per-verifier verification history log.
// What it does track is which students have granted THIS verifier access
// (real consent records) — shown here instead of a fabricated history.
export default function VerificationHistory() {
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { consentService.list().then(setConsents).finally(() => setLoading(false)); }, []);

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">My Access Grants</h1>
      <p className="text-slate-400 text-sm mb-6">
        Credentials that students have consented to share with your verifier account. (This backend does not log a
        separate per-lookup verification history — every actual verification is recorded on the credential's own
        audit trail server-side.)
      </p>

      <div className="glass-card p-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-white/10">
              <th className="p-3 font-medium">Purpose</th>
              <th className="p-3 font-medium">Credential</th>
              <th className="p-3 font-medium">Granted</th>
              <th className="p-3 font-medium">Expires</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {consents.map((c) => (
              <tr key={c.id} className="border-b border-white/5">
                <td className="p-3">{c.purpose}</td>
                <td className="p-3 font-mono text-xs">{c.credential_id || "All credentials"}</td>
                <td className="p-3 text-slate-400">{c.granted_at?.slice(0, 10)}</td>
                <td className="p-3 text-slate-400">{c.expires_at ? c.expires_at.slice(0, 10) : "—"}</td>
                <td className="p-3"><StatusBadge status={c.status} /></td>
                <td className="p-3">
                  {c.status === "ACTIVE" && c.credential_id && (
                    <Link to={`/verifier/verify/${encodeURIComponent(c.credential_id)}`} className="text-xs text-cyan-300">Verify →</Link>
                  )}
                </td>
              </tr>
            ))}
            {!loading && consents.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-500">No students have granted you access yet.</td></tr>}
            {loading && <tr><td colSpan={6} className="p-6 text-center text-slate-500">Loading…</td></tr>}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
