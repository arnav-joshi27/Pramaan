import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Zap, UserCheck, Eye, Ban, Landmark, Link2, LockKeyhole, Globe2, Check, X,
} from "lucide-react";
import PageShell from "../components/PageShell";

const FEATURES = [
  {
    icon: ShieldCheck, title: "Tamper-Proof Credentials",
    desc: "Every credential is digitally signed at issuance. Any unauthorized change to its content invalidates the signature, so tampering is detected — not guessed at.",
  },
  {
    icon: Zap, title: "Instant Verification",
    desc: "Verifiers check authenticity in seconds by querying the credential's signature, status and issuer trust — no manual phone calls or emails to the institution.",
  },
  {
    icon: UserCheck, title: "Student Ownership",
    desc: "Credentials live in the student's own wallet. Nothing is shared with a verifier unless the student explicitly approves the request.",
  },
  {
    icon: Eye, title: "Selective Disclosure",
    desc: "Share only the fields a verifier actually asked for.",
    demo: true,
  },
  {
    icon: Ban, title: "Revocation & Status",
    desc: "Every credential carries a live status the issuer can update.",
    statusDemo: true,
  },
  {
    icon: Landmark, title: "Academic Trust Registry",
    desc: "A registry of accredited institutions, their DIDs and current signing keys, so verifiers can confirm an issuer is genuine before trusting a signature.",
  },
  {
    icon: Link2, title: "Blockchain Integrity",
    desc: "Credential hashes and status events are anchored to an integrity layer for tamper detection — shown here as simulated demo hashes and block references.",
  },
  {
    icon: LockKeyhole, title: "Privacy",
    desc: "Personal academic information is stored off-chain. The integrity layer never holds sensitive student data — only cryptographic proofs.",
  },
  {
    icon: Globe2, title: "Global Interoperability",
    desc: "Designed with a standards-oriented architecture in mind, so credentials can eventually be recognized across institutions and borders.",
  },
];

function SelectiveDisclosureDemo() {
  const [fields, setFields] = useState({
    Degree: true, University: true, "Graduation Year": true, Programme: false, CGPA: false, "Full Transcript": false,
  });
  return (
    <div className="mt-4 grid sm:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        {Object.keys(fields).map((k) => (
          <label key={k} className="flex items-center justify-between text-xs bg-white/5 rounded-lg px-3 py-2 cursor-pointer">
            {k}
            <input type="checkbox" checked={fields[k]} onChange={() => setFields((f) => ({ ...f, [k]: !f[k] }))} className="accent-cyan-400" />
          </label>
        ))}
      </div>
      <div className="glass p-3">
        <div className="text-xs text-cyan-300 font-semibold mb-2">Information to be shared</div>
        <div className="space-y-1">
          {Object.entries(fields).map(([k, v]) => (
            <div key={k} className="flex items-center gap-2 text-xs">
              {v ? <Check size={12} className="text-emerald-400" /> : <X size={12} className="text-slate-600" />}
              <span className={v ? "text-slate-200" : "text-slate-600 line-through"}>{k}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusDemo() {
  const statuses = [
    { label: "ACTIVE", cls: "status-active" },
    { label: "SUSPENDED", cls: "status-suspended" },
    { label: "REVOKED", cls: "status-revoked" },
    { label: "SUPERSEDED", cls: "status-superseded" },
  ];
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {statuses.map((s) => <span key={s.label} className={`badge ${s.cls}`}>{s.label}</span>)}
    </div>
  );
}

export default function Features() {
  return (
    <PageShell>
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-cyan-300 text-xs font-semibold tracking-[0.2em] mb-3">PLATFORM CAPABILITIES</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Built for Trust, Speed and Privacy</h1>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: (i % 4) * 0.05 }}
            className="glass-card p-6"
          >
            <div className="w-11 h-11 rounded-xl bg-cyan-400/10 text-cyan-300 flex items-center justify-center mb-4">
              <f.icon size={20} />
            </div>
            <h3 className="font-display font-semibold mb-2">{f.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            {f.demo && <SelectiveDisclosureDemo />}
            {f.statusDemo && <StatusDemo />}
          </motion.div>
        ))}
      </div>
    </PageShell>
  );
}
