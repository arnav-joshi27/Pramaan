import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, GraduationCap, Globe, Eye, Share2, Download } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { credentialService } from "../../services/credentialService";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";
import ShareCredentialModal from "./ShareCredentialModal";

const ICONS = { Degree: GraduationCap, Transcript: FileText, "Migration Certificate": Globe };

export default function MyCredentials() {
  const { session } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [shareTarget, setShareTarget] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const load = () => credentialService.getAll().then(setCredentials).catch(() => setCredentials([]));
  useEffect(() => { load(); }, [session.id]);

  const downloadDemo = (c) => {
    const blob = new Blob([JSON.stringify(c, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${c.credentialId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = filter === "ALL" ? credentials : credentials.filter((c) => c.status === filter);

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold">My Credentials</h1>
          <p className="text-slate-400 text-sm">All credentials issued to you, cryptographically signed by their issuer.</p>
        </div>
        <div className="flex gap-2">
          {["ALL", "ACTIVE", "SUSPENDED", "REVOKED"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${filter === f ? "border-cyan-400/50 text-cyan-300 bg-cyan-400/10" : "border-white/10 text-slate-400"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => {
          const Icon = ICONS[c.type] || FileText;
          return (
            <div key={c.id} className="glass-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-cyan-400/10 text-cyan-300 flex items-center justify-center"><Icon size={20} /></div>
                <StatusBadge status={c.status} />
              </div>
              <h3 className="font-display font-semibold mb-1">{c.title}</h3>
              <p className="text-xs text-slate-400 mb-4">{c.institution}</p>
              <p className="text-[11px] text-slate-500 mb-4">Issued {c.issueDate} · {c.credentialId}</p>
              <div className="flex flex-wrap gap-2">
                <Link to={`/student/credentials/${c.id}`} className="btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1"><Eye size={12} /> View</Link>
                <button onClick={() => setShareTarget(c)} className="btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1"><Share2 size={12} /> Share</button>
                <button onClick={() => downloadDemo(c)} className="btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1"><Download size={12} /> Download</button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-slate-500 col-span-full text-center py-10">No credentials match this filter.</p>}
      </div>

      {shareTarget && (
        <ShareCredentialModal credential={shareTarget} onClose={() => setShareTarget(null)} onShared={load} />
      )}
    </PageShell>
  );
}
