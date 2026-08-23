import { motion } from "framer-motion";
import { Building2, FileCog, Signature, Wallet, SendHorizonal, UserCheck, ShieldCheck, PartyPopper } from "lucide-react";
import PageShell from "../components/PageShell";

const STEPS = [
  { icon: Building2, title: "University Issuer", desc: "The university verifies the academic record against its own registrar systems." },
  { icon: FileCog, title: "Credential Creation", desc: "The system generates a structured transcript, degree, or migration credential." },
  { icon: Signature, title: "Digital Signature", desc: "The university cryptographically signs the credential with its issuer key." },
  { icon: Wallet, title: "Student Wallet", desc: "The signed credential is delivered directly into the student's academic wallet." },
  { icon: SendHorizonal, title: "Verification Request", desc: "An employer, university, or embassy requests specific credential information." },
  { icon: UserCheck, title: "Student Consent", desc: "The student reviews the request and approves or rejects it — selectively." },
  { icon: ShieldCheck, title: "Verification", desc: "The engine checks issuer authenticity, signature, schema, integrity, status and consent." },
  { icon: PartyPopper, title: "Result", desc: "A verified result is returned instantly, with a full breakdown of every check." },
];

export default function HowItWorks() {
  return (
    <PageShell>
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-cyan-300 text-xs font-semibold tracking-[0.2em] mb-3">END-TO-END WORKFLOW</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">How PRAMAAN Works</h1>
        <p className="text-slate-400 mt-4">From issuance to instant verification — every step is cryptographically anchored and student-controlled.</p>
      </div>

      <div className="relative">
        <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-400/40 via-violet-400/40 to-transparent -translate-x-1/2" />
        <div className="space-y-6">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4 }}
              className={`flex ${i % 2 === 0 ? "lg:justify-start" : "lg:justify-end"}`}
            >
              <div className="glass-card p-6 max-w-xl w-full flex gap-4">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-cyan-400/10 text-cyan-300 flex items-center justify-center">
                  <step.icon size={20} />
                </div>
                <div>
                  <div className="text-xs text-cyan-400/70 font-semibold mb-1">STEP {i + 1}</div>
                  <h3 className="font-display font-semibold mb-1.5">{step.title}</h3>
                  <p className="text-sm text-slate-400">{step.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-16 glass-card p-8 text-center">
        <div className="badge status-active mx-auto mb-4">CREDENTIAL VERIFIED</div>
        <p className="text-sm text-slate-400">Every verification runs issuer authenticity, digital signature, schema, credential integrity, blockchain proof, credential status and student consent checks — every time.</p>
      </div>
    </PageShell>
  );
}
