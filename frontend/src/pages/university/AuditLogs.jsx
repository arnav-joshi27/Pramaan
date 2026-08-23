import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { auditService } from "../../services/auditService";
import PageShell from "../../components/PageShell";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditService.getLogs().then((res) => {
      if (Array.isArray(res)) setLogs(res);
      else { setLogs([]); setError(res?.error || "Unable to load audit events."); }
      setLoading(false);
    });
  }, []);

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Audit Logs</h1>
      <p className="text-slate-400 text-sm mb-6">An append-only log of credential and account events.</p>

      {error && (
        <div className="glass-card p-5 mb-6 flex items-start gap-3 text-sm text-amber-300">
          <ShieldAlert size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Access restricted</p>
            <p className="text-slate-400 text-xs mt-1">
              The backend restricts GET /api/v1/audit-events to system administrator accounts. ({error})
            </p>
          </div>
        </div>
      )}

      <div className="glass-card p-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-white/10">
              <th className="p-3 font-medium">Timestamp</th>
              <th className="p-3 font-medium">Actor</th>
              <th className="p-3 font-medium">Action</th>
              <th className="p-3 font-medium">Entity</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-white/5">
                <td className="p-3 text-slate-400">{new Date(l.occurred_at).toLocaleString()}</td>
                <td className="p-3 font-mono text-xs">{l.actor_user_id || "system"}</td>
                <td className="p-3">{l.action}</td>
                <td className="p-3 font-mono text-xs text-slate-400">{l.entity_type} · {l.entity_id}</td>
              </tr>
            ))}
            {!loading && logs.length === 0 && !error && (
              <tr><td colSpan={4} className="p-6 text-center text-slate-500">No audit events yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
