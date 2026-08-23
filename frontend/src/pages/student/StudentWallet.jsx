import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { GraduationCap, FileText, Globe, Share2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { credentialService } from "../../services/credentialService";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import ShareCredentialModal from "./ShareCredentialModal";

const ICONS = { Degree: GraduationCap, Transcript: FileText, "Migration Certificate": Globe };
const EMOJI = { Degree: "🎓", Transcript: "📄", "Migration Certificate": "📜" };

export default function StudentWallet() {
  const { session } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [qrTarget, setQrTarget] = useState(null);
  const [qrUrl, setQrUrl] = useState("");
  const [shareTarget, setShareTarget] = useState(null);

  useEffect(() => { credentialService.getAll().then(setCredentials).catch(() => setCredentials([])); }, [session.id]);

  const openQr = async (c) => {
    setQrTarget(c);
    try {
      const { verification_url } = await credentialService.getQr(c.credentialId);
      setQrUrl(verification_url);
    } catch {
      setQrUrl("");
    }
  };

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">My Academic Wallet</h1>
      <p className="text-slate-400 text-sm mb-8">All your credentials, secured and ready to present.</p>

      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-4">
          {credentials.map((c) => {
            const Icon = ICONS[c.type] || FileText;
            return (
              <div key={c.id} className="glass-card p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-cyan-400/10 text-cyan-300 flex items-center justify-center"><Icon size={20} /></div>
                  <div>
                    <p className="font-medium text-sm">{c.title}</p>
                    <p className="text-xs text-slate-500">{c.institution} · Issued {c.issueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={c.status} />
                  <button onClick={() => openQr(c)} className="btn-outline px-3 py-1.5 text-xs">QR</button>
                  <button onClick={() => setShareTarget(c)} className="btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1"><Share2 size={12} /> Share</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile-style wallet preview */}
        <div className="flex justify-center lg:justify-end">
          <div className="w-[260px] rounded-[2rem] border border-white/10 bg-[#070b16] p-4 shadow-[0_0_60px_-15px_rgba(34,224,255,0.25)]">
            <div className="text-center text-[11px] text-slate-500 mb-3">MY ACADEMIC WALLET</div>
            <div className="space-y-2">
              {credentials.map((c) => (
                <div key={c.id} className="bg-white/5 rounded-xl px-3 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{EMOJI[c.type]}</span>
                    <div>
                      <p className="text-xs font-medium">{c.title}</p>
                      <p className="text-[10px] text-slate-500">{c.institution}</p>
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-4 gap-1 text-center">
              {["Home", "Share", "Scan", "More"].map((l) => (
                <div key={l} className="text-[9px] text-slate-500 py-2 rounded-lg bg-white/5">{l}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {qrTarget && (
        <Modal open onClose={() => setQrTarget(null)} title={`Verification QR — ${qrTarget.title}`}>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="bg-white p-4 rounded-xl">
              <QRCodeSVG value={qrUrl || qrTarget.credentialId} size={180} />
            </div>
            <p className="text-xs text-slate-500 text-center break-all">
              {qrUrl ? qrUrl : `A verifier can scan this to look up ${qrTarget.credentialId}.`}
            </p>
          </div>
        </Modal>
      )}
      {shareTarget && <ShareCredentialModal credential={shareTarget} onClose={() => setShareTarget(null)} />}
    </PageShell>
  );
}
