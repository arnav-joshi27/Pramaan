import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle, ShieldCheck, ShieldX, Download } from "lucide-react";
import { verificationService, VERIFICATION_STAGES } from "../../services/verificationService";
import PageShell from "../../components/PageShell";

const OUTCOME_META = {
  VERIFIED: { title: "CREDENTIAL VERIFIED", color: "text-emerald-300", icon: ShieldCheck, ring: "bg-emerald-400/10" },
  REVOKED: { title: "CREDENTIAL REVOKED", color: "text-red-300", icon: ShieldX, ring: "bg-red-400/10" },
  SUSPENDED: { title: "CREDENTIAL SUSPENDED", color: "text-amber-300", icon: ShieldX, ring: "bg-amber-400/10" },
  TAMPERED: { title: "TAMPER DETECTED", color: "text-red-300", icon: ShieldX, ring: "bg-red-400/10" },
  NOT_FOUND: { title: "CREDENTIAL NOT FOUND", color: "text-amber-300", icon: ShieldX, ring: "bg-amber-400/10" },
  INVALID: { title: "CREDENTIAL INVALID", color: "text-amber-300", icon: ShieldX, ring: "bg-amber-400/10" },
};

const CHECK_LABELS = [
  ["found", "Credential Exists"],
  ["integrity", "Integrity Hash Valid"],
  ["status", "Status Active"],
  ["blockchain", "Blockchain Anchor Verified"],
];

export default function VerificationFlow() {
  const { id } = useParams();
  const [stageIdx, setStageIdx] = useState(-1);
  const [result, setResult] = useState(null);
  const ran = useRef(false);

  useEffect(() => {
    ran.current = false;
    setResult(null);
    setStageIdx(-1);
    ran.current = true;
    verificationService.verifyCredential(id, { onStage: (_, i) => setStageIdx(i) }).then(setResult);
  }, [id]);

  const downloadReport = () => {
    const report = {
      credentialId: result.credentialId,
      outcome: result.outcome,
      checks: result.checks,
      integrity: result.integrity,
      blockchain: result.blockchain,
      verificationTime: `${result.timeSec}s`,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `verification-report-${result.credentialId}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  if (!result) {
    return (
      <PageShell className="max-w-lg">
        <div className="glass-card p-10">
          <div className="space-y-4">
            {VERIFICATION_STAGES.map((s, i) => (
              <div key={s} className={`flex items-center gap-3 text-sm ${i > stageIdx ? "text-slate-600" : i === stageIdx ? "text-cyan-300" : "text-emerald-400"}`}>
                {i < stageIdx ? <CheckCircle2 size={16} /> : i === stageIdx ? <Loader2 size={16} className="animate-spin" /> : <div className="w-4 h-4 rounded-full border border-slate-700" />}
                {s}...
              </div>
            ))}
          </div>
        </div>
      </PageShell>
    );
  }

  const meta = OUTCOME_META[result.outcome] || OUTCOME_META.NOT_FOUND;
  const Icon = meta.icon;

  return (
    <PageShell className="max-w-2xl">
      <div className="glass-card p-10 text-center mb-6">
        <div className={`w-16 h-16 rounded-full ${meta.ring} ${meta.color} flex items-center justify-center mx-auto mb-4`}>
          <Icon size={30} />
        </div>
        <h1 className={`font-display text-2xl font-bold mb-1 ${meta.color}`}>{meta.title}</h1>
        <p className="text-xs text-slate-500 font-mono">{result.credentialId}</p>
        {result.institution?.name && <p className="text-sm text-slate-400 mt-2">Issued by {result.institution.name}</p>}
      </div>

      <div className="glass-card p-6 mb-6">
        <div className="grid sm:grid-cols-2 gap-3">
          {CHECK_LABELS.map(([key, label]) => (
            <div key={key} className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3 text-sm">
              <span>{label}</span>
              {result.checks[key] ? <CheckCircle2 size={16} className="text-emerald-400" /> : <XCircle size={16} className="text-red-400" />}
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-6 text-sm">
          <div><p className="text-xs text-slate-500">Verification Time</p><p>{result.timeSec} seconds</p></div>
          <div><p className="text-xs text-slate-500">Blockchain Status</p><p>{result.blockchain?.status || "NOT_CONFIGURED"}</p></div>
        </div>
        {result.blockchain?.status === "NOT_CONFIGURED" && (
          <p className="text-xs text-slate-500 mt-4">
            This PRAMAAN deployment does not have a blockchain provider configured, so blockchain anchoring cannot be
            verified. Integrity is guaranteed instead by the server-side SHA-256 hash check above.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={downloadReport} className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"><Download size={14} /> Download Verification Report</button>
        <Link to="/verifier/portal" className="btn-outline px-5 py-2.5 text-sm">Verify Another Credential</Link>
        <Link to="/verifier/history" className="btn-outline px-5 py-2.5 text-sm">My Access Grants</Link>
      </div>
    </PageShell>
  );
}
