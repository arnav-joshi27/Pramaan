import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Hash, Upload, ScanLine } from "lucide-react";
import PageShell from "../../components/PageShell";

const TABS = [
  { key: "id", label: "Credential ID", icon: Hash },
  { key: "upload", label: "Upload Credential File", icon: Upload },
];

export default function VerifierPortal() {
  const [tab, setTab] = useState("id");
  const [credentialId, setCredentialId] = useState("");
  const [fileName, setFileName] = useState("");
  const navigate = useNavigate();

  const goVerify = (id) => navigate(`/verifier/verify/${encodeURIComponent(id.trim())}`);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.credentialId || data.credential_id) {
          goVerify(data.credentialId || data.credential_id);
        }
      } catch {
        // ignore invalid file — the user can still type the ID manually
      }
    };
    reader.readAsText(file);
  };

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Verification Portal</h1>
      <p className="text-slate-400 text-sm mb-8">Verify academic credentials against the PRAMAAN backend.</p>

      <div className="glass-card p-8 max-w-2xl">
        <div className="flex gap-2 mb-8 border-b border-white/10 pb-1">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 -mb-px ${tab === t.key ? "border-cyan-400 text-cyan-300" : "border-transparent text-slate-400"}`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {tab === "id" && (
          <form onSubmit={(e) => { e.preventDefault(); if (credentialId.trim()) goVerify(credentialId); }} className="space-y-4">
            <label className="text-xs text-slate-400 mb-1 block">Credential ID</label>
            <input value={credentialId} onChange={(e) => setCredentialId(e.target.value)} placeholder="PRM-XXXXXXXXXXXXXXXX"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono" />
            <p className="text-[11px] text-slate-500">
              Ask the credential holder for their Credential ID, or scan the QR code they've shared from their wallet.
            </p>
            <button type="submit" className="btn-primary w-full py-3 text-sm">Verify Credential</button>
          </form>
        )}

        {tab === "upload" && (
          <div className="text-center">
            <label className="block border-2 border-dashed border-white/10 rounded-2xl py-12 cursor-pointer hover:border-cyan-400/40 transition-colors">
              <Upload className="mx-auto text-slate-500 mb-3" size={28} />
              <p className="text-sm text-slate-400">{fileName || "Click to select a credential export JSON file"}</p>
              <input type="file" accept=".json" className="hidden" onChange={handleUpload} />
            </label>
            <p className="text-[11px] text-slate-500 mt-3 inline-flex items-center gap-1.5 justify-center">
              <ScanLine size={12} /> Live camera QR scanning is not wired up in this build — use Credential ID entry instead.
            </p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
