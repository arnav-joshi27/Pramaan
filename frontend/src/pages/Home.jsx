import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck, Zap, UserCheck, Eye, Ban, Landmark, Link2, Globe2, ArrowRight,
} from "lucide-react";
import BlockchainVisual from "../components/BlockchainVisual";
import PageShell from "../components/PageShell";

const FEATURES = [
  { icon: ShieldCheck, title: "Tamper-Proof Credentials", desc: "Digitally signed credentials detect any unauthorized change instantly." },
  { icon: Zap, title: "Instant Verification", desc: "Verify authenticity in seconds — no manual calls or emails to the issuer." },
  { icon: UserCheck, title: "Student-Owned Records", desc: "Students hold their credentials and decide who can see them." },
  { icon: Eye, title: "Selective Disclosure", desc: "Share only the fields a verifier actually needs, nothing more." },
  { icon: Ban, title: "Revocation & Status", desc: "Live status — Active, Suspended, Revoked, Superseded — always current." },
  { icon: Landmark, title: "Academic Trust Registry", desc: "A registry of accredited institutions and their signing keys." },
  { icon: Link2, title: "Blockchain Integrity", desc: "Cryptographic hashes anchored for tamper detection and audit." },
  { icon: Globe2, title: "Global Interoperability", desc: "Built toward open verifiable-credential standards." },
];

const WORKFLOW = ["University", "Credential Issued", "Digitally Signed", "Student Wallet", "Verification Request", "Student Consent", "Instant Verification"];

export default function Home() {
  return (
    <div>
      <section className="relative overflow-hidden grid-bg border-b border-white/5 min-h-[92vh] flex flex-col">
        {/* atmospheric glows */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute -top-32 -right-32 w-[550px] h-[550px] bg-cyan-500/10 rounded-full blur-[120px]" />
          <div className="absolute top-1/2 -left-32 w-[450px] h-[450px] bg-violet-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] bg-blue-500/10 rounded-full blur-[100px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#05070d]" />
        </div>

        {/* oversized background typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center lg:justify-end overflow-hidden pointer-events-none select-none z-0"
        >
          <span className="font-display font-bold text-[26vw] lg:text-[15vw] leading-none tracking-tight whitespace-nowrap text-white/[0.035] lg:pr-8">
            PRAMAAN
          </span>
        </div>

        {/* full-screen Spline blockchain background */}
        <div className="absolute inset-0 z-[1] pointer-events-none lg:pointer-events-auto">
          <BlockchainVisual />
        </div>

        {/* readability gradient over the Spline */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(2,8,18,0.90) 0%, rgba(2,8,18,0.55) 35%, rgba(2,8,18,0.05) 75%)",
          }}
        />

        <PageShell className="relative z-10 flex-1 flex flex-col justify-center py-16 lg:py-10">
          <div className="max-w-xl mr-auto ml-0 lg:ml-[clamp(0px,2vw,60px)]">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                className="inline-flex items-center gap-2 text-cyan-300 text-xs font-semibold tracking-[0.2em] mb-5 px-3 py-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/[0.04]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_rgba(34,224,255,0.6)]" />
                DECENTRALIZED ACADEMIC CREDENTIALS
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.05] text-white"
              >
                Academic<br />
                Verification,{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent glow-text">
                  Reimagined.
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="mt-6 text-lg text-slate-300 max-w-md"
              >
                Issue, own and verify academic credentials instantly — without paper, delays or manual verification.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
                className="mt-9 flex flex-wrap gap-3"
              >
                <Link to="/login" className="btn-primary px-6 py-3 text-sm inline-flex items-center gap-2">
                  Get Started <ArrowRight size={16} />
                </Link>
                <Link to="/how-it-works" className="btn-outline px-6 py-3 text-sm">See How It Works</Link>
                <Link to="/login" className="px-6 py-3 text-sm text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
                  Verify a Credential <ArrowRight size={14} />
                </Link>
              </motion.div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="relative z-10 mt-10 lg:mt-14 flex flex-wrap items-center justify-center lg:justify-start gap-x-10 gap-y-4"
          >
            <div className="text-center lg:text-left">
              <div className="text-cyan-300 font-display text-xl font-bold glow-text">&lt;10s</div>
              <div className="text-[11px] tracking-[0.15em] text-slate-500 mt-0.5">VERIFICATION TARGET</div>
            </div>
            <div className="w-px h-8 bg-white/10 hidden sm:block" />
            <div className="text-center lg:text-left">
              <div className="text-cyan-300 font-display text-xl font-bold glow-text">0</div>
              <div className="text-[11px] tracking-[0.15em] text-slate-500 mt-0.5">MANUAL EMAILS</div>
            </div>
            <div className="w-px h-8 bg-white/10 hidden sm:block" />
            <div className="text-center lg:text-left">
              <div className="text-cyan-300 font-display text-xl font-bold glow-text">100%</div>
              <div className="text-[11px] tracking-[0.15em] text-slate-500 mt-0.5">STUDENT CONTROLLED</div>
            </div>
          </motion.div>
        </PageShell>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="relative z-10 pb-8 flex flex-col items-center gap-2 text-slate-500"
        >
          <span className="text-[10px] tracking-[0.3em]">SCROLL</span>
          <span className="relative w-[1px] h-9 bg-white/10 overflow-hidden">
            <motion.span
              className="absolute left-0 top-0 w-full h-1/2 bg-gradient-to-b from-cyan-300 to-transparent"
              animate={{ y: ["-100%", "200%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </motion.div>
      </section>

      <PageShell>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-card p-8">
            <h2 className="font-display text-2xl font-semibold mb-3 text-red-300">The Problem</h2>
            <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
              <li>Paper-based transcripts and degrees are slow to issue and easy to lose.</li>
              <li>Manual verification means emails, phone calls, and days of waiting.</li>
              <li>Forged or altered documents are hard to detect.</li>
              <li>Students depend entirely on institutions to respond to requests.</li>
              <li>Delayed verification stalls admissions, hiring and visa processing.</li>
            </ul>
          </div>
          <div className="glass-card p-8">
            <h2 className="font-display text-2xl font-semibold mb-3 text-cyan-300">The Solution</h2>
            <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
              <li>Cryptographically signed credentials that can't be silently altered.</li>
              <li>Students own their credentials in a personal academic wallet.</li>
              <li>Verifiers get instant, automated verification results.</li>
              <li>Selective disclosure — share only what's requested.</li>
              <li>Revocation and live status, anchored for integrity and audit.</li>
            </ul>
          </div>
        </div>
      </PageShell>

      <PageShell>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-center mb-10">How PRAMAAN Works</h2>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {WORKFLOW.map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className="glass-card px-4 py-3 text-sm font-medium text-center min-w-[140px]">{step}</div>
              {i < WORKFLOW.length - 1 && <ArrowRight size={16} className="text-cyan-400/60 shrink-0" />}
            </div>
          ))}
        </div>
      </PageShell>

      <PageShell>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-center mb-2">Core Features</h2>
        <p className="text-center text-slate-400 mb-10">Everything needed to issue, hold and verify credentials with confidence.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass-card p-5">
              <div className="w-10 h-10 rounded-lg bg-cyan-400/10 text-cyan-300 flex items-center justify-center mb-4">
                <f.icon size={18} />
              </div>
              <h3 className="font-semibold text-sm mb-1.5">{f.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </PageShell>

      <PageShell>
        <div className="glass-card p-8 sm:p-10 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-8">Why It Matters</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-display font-bold text-cyan-300">&lt;10 sec</div>
              <div className="text-xs text-slate-400 mt-1">Target Verification Time</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-cyan-300">Eliminated</div>
              <div className="text-xs text-slate-400 mt-1">Manual Verification (supported workflows)</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-cyan-300">Reduced</div>
              <div className="text-xs text-slate-400 mt-1">Document Fraud Risk</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-cyan-300">Full</div>
              <div className="text-xs text-slate-400 mt-1">Student Sharing Control</div>
            </div>
          </div>
        </div>
      </PageShell>
    </div>
  );
}
