import { Target, Eye, Cpu } from "lucide-react";
import PageShell from "../components/PageShell";

const TECH = ["Verifiable Credentials", "Digital Signatures", "Blockchain Integrity Layer", "Student Consent Records", "Selective Disclosure", "Academic Trust Registry"];

export default function About() {
  return (
    <PageShell>
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-cyan-300 text-xs font-semibold tracking-[0.2em] mb-3">ABOUT PRAMAAN</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Building Trust Through Technology</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="glass-card p-8">
          <div className="w-11 h-11 rounded-xl bg-cyan-400/10 text-cyan-300 flex items-center justify-center mb-4"><Target size={20} /></div>
          <h2 className="font-display text-xl font-semibold mb-2">Mission</h2>
          <p className="text-sm text-slate-400">Make academic credentials portable, trustworthy and student-controlled — everywhere in the world.</p>
        </div>
        <div className="glass-card p-8">
          <div className="w-11 h-11 rounded-xl bg-violet-400/10 text-violet-300 flex items-center justify-center mb-4"><Eye size={20} /></div>
          <h2 className="font-display text-xl font-semibold mb-2">Vision</h2>
          <p className="text-sm text-slate-400">A world where academic verification takes seconds instead of days, for every institution and every student.</p>
        </div>
      </div>

      <div className="glass-card p-8">
        <div className="w-11 h-11 rounded-xl bg-blue-400/10 text-blue-300 flex items-center justify-center mb-4"><Cpu size={20} /></div>
        <h2 className="font-display text-xl font-semibold mb-4">Technology</h2>
        <div className="flex flex-wrap gap-2">
          {TECH.map((t) => (
            <span key={t} className="badge status-pending">{t}</span>
          ))}
        </div>
      </div>

      <div className="mt-10 grid sm:grid-cols-3 gap-6 text-center">
        <div className="glass-card p-6"><div className="text-3xl font-display font-bold text-cyan-300">10K+</div><div className="text-xs text-slate-400 mt-1">Institutions (Target)</div></div>
        <div className="glass-card p-6"><div className="text-3xl font-display font-bold text-cyan-300">1M+</div><div className="text-xs text-slate-400 mt-1">Credentials (Target)</div></div>
        <div className="glass-card p-6"><div className="text-3xl font-display font-bold text-cyan-300">150+</div><div className="text-xs text-slate-400 mt-1">Countries (Target)</div></div>
      </div>
    </PageShell>
  );
}
