import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Share2 } from "lucide-react";
import { credentialService } from "../../services/credentialService";
import { verificationService } from "../../services/verificationService";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";
import BlockchainVisual from "../../components/BlockchainVisual";
import ShareCredentialModal from "./ShareCredentialModal";

export default function CredentialDetails() {
  const { id } = useParams();
  const [credential, setCredential] = useState(null);
  const [verification, setVerification] = useState(null);
  const [sharing, setSharing] = useState(false);

  const load = () => {
    credentialService.getById(id).then((c) => {
      setCredential(c);
      if (c) {
        verificationService.verifyCredential(c.credentialId).then(setVerification);
      }
    });
  };
  useEffect(() => { load(); }, [id]);

  if (!credential) return <PageShell><p className="text-slate-400">Loading credential…</p></PageShell>;

  return (
    <PageShell>
      <Link to="/student/credentials" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6">
        <ArrowLeft size={15} /> Back to My Credentials
      </Link>

      <div className="glass-card p-8 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">{credential.title}</h1>
          <p className="text-slate-400 text-sm">{credential.institution}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={credential.status} />
          <button onClick={() => setSharing(true)} className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5"><Share2 size={14} /> Manage Access</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="glass-card p-6">
            <h2 className="font-display font-semibold mb-4 text-cyan-300">Credential Data</h2>
            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div><dt className="text-slate-500 text-xs">Institution</dt><dd>{credential.institution}</dd></div>
              <div><dt className="text-slate-500 text-xs">Credential Type</dt><dd>{credential.type}</dd></div>
              {credential.programme && <div><dt className="text-slate-500 text-xs">Programme</dt><dd>{credential.programme}</dd></div>}
              {credential.graduationYear && <div><dt className="text-slate-500 text-xs">Graduation Year</dt><dd>{credential.graduationYear}</dd></div>}
              {credential.cgpa && <div><dt className="text-slate-500 text-xs">CGPA</dt><dd>{credential.cgpa}</dd></div>}
              <div><dt className="text-slate-500 text-xs">Issue Date</dt><dd>{credential.issueDate}</dd></div>
              <div><dt className="text-slate-500 text-xs">Credential ID</dt><dd className="font-mono text-xs">{credential.credentialId}</dd></div>
            </dl>
            {credential.semesters.length > 0 && (
              <div className="mt-5">
                <p className="text-xs text-slate-500 mb-2">Semester Records</p>
                <div className="space-y-1.5 text-sm">
                  {credential.semesters.map((s, i) => (
                    <div key={i} className="flex justify-between bg-white/5 rounded-lg px-3 py-2">
                      <span>{s.semester} — {s.course}</span>
                      <span className="text-slate-400">{s.credits} cr · {s.grade}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="glass-card p-6">
            <h2 className="font-display font-semibold mb-4 text-cyan-300">Cryptographic Proof</h2>
            <p className="text-xs text-slate-500 mb-1">Integrity Hash ({credential.hashAlgorithm || "n/a"})</p>
            <p className="font-mono text-xs break-all bg-white/5 rounded-lg px-3 py-2">{credential.hash || "Not available"}</p>
          </section>

          <section className="glass-card p-6">
            <h2 className="font-display font-semibold mb-4 text-cyan-300">Blockchain Integrity</h2>
            <BlockchainVisual compact />
            {verification && (
              <dl className="grid sm:grid-cols-2 gap-4 text-sm mt-4">
                <div><dt className="text-slate-500 text-xs">Integrity Status</dt><dd>{verification.integrity?.status}</dd></div>
                <div><dt className="text-slate-500 text-xs">Blockchain Anchor</dt><dd>{verification.blockchain?.status}</dd></div>
              </dl>
            )}
            {verification?.blockchain?.status === "NOT_CONFIGURED" && (
              <p className="text-xs text-slate-500 mt-3">
                This deployment does not have a blockchain provider configured. Integrity is currently guaranteed by the
                server-side SHA-256 hash above, not an on-chain anchor.
              </p>
            )}
          </section>

          <section className="glass-card p-6">
            <h2 className="font-display font-semibold mb-4 text-cyan-300">Status History</h2>
            <div className="space-y-3">
              {credential.statusHistory.map((h, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <StatusBadge status={h.status === "ISSUED" ? "ACTIVE" : h.status} />
                  <div>
                    <p className="text-slate-300">{h.note}</p>
                    <p className="text-xs text-slate-500">{h.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="glass-card p-6">
            <h2 className="font-display font-semibold mb-4 text-cyan-300">Issuer Information</h2>
            <div className="text-sm space-y-2">
              <p className="font-medium">{credential.institution}</p>
              <StatusBadge status="ACTIVE" />
              {credential.institutionCode && <p className="text-xs text-slate-500 font-mono">{credential.institutionCode}</p>}
            </div>
          </section>
        </div>
      </div>

      {sharing && <ShareCredentialModal credential={credential} onClose={() => setSharing(false)} onShared={load} />}
    </PageShell>
  );
}
