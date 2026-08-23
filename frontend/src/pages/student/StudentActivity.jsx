import { useEffect, useState } from "react";
import { ShieldCheck, XCircle, Lock } from "lucide-react";
import { consentService } from "../../services/consentService";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";

const ICONS = { ACTIVE: ShieldCheck, REVOKED: XCircle, EXPIRED: Lock };

export default function StudentActivity() {
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    consentService.getRequestsForStudent()
      .then(setConsents)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Activity</h1>
      <p className="text-slate-400 text-sm mb-8">
        A record of consent you've granted verifiers to access your credentials — sourced directly from the backend.
      </p>

      <div className="relative pl-6 border-l border-white/10 space-y-6">
        {loading && <p className="text-sm text-slate-500">Loading…</p>}
        {!loading && consents.length === 0 && (
          <p className="text-sm text-slate-500">No consent activity yet — granting or revoking access to a verifier will appear here.</p>
        )}
        {consents.map((c) => {
          const Icon = ICONS[c.status] || ShieldCheck;
          return (
            <div key={c.id} className="relative">
              <div className="absolute -left-[29px] top-0.5 w-4 h-4 rounded-full bg-cyan-400/20 border border-cyan-400/60 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </div>
              <div className="glass-card p-4 flex items-start gap-3">
                <div className="w-9 h-9 shrink-0 rounded-lg bg-cyan-400/10 text-cyan-300 flex items-center justify-center"><Icon size={16} /></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{c.purpose}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs text-slate-400">
                    Granted {c.granted_at?.slice(0, 10)}
                    {c.credential_id ? ` · Credential ${c.credential_id}` : " · All credentials"}
                    {c.revoked_at ? ` · Revoked ${c.revoked_at.slice(0, 10)}` : ""}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
