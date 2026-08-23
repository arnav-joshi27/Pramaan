import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <Logo />
          <p className="text-sm text-slate-400 mt-3 max-w-xs">
            Trust academic credentials. Verify instantly. A student-owned credential platform powered by cryptographic verification.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-3">Platform</div>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/how-it-works" className="hover:text-cyan-300">How It Works</Link></li>
            <li><Link to="/features" className="hover:text-cyan-300">Features</Link></li>
            <li><Link to="/login" className="hover:text-cyan-300">Verify a Credential</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-3">Company</div>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/about" className="hover:text-cyan-300">About</Link></li>
            <li><Link to="/contact" className="hover:text-cyan-300">Contact</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500 mb-3">Status</div>
          <p className="text-sm text-slate-400">All systems operating in <span className="text-cyan-300">Demo Mode</span>. No real blockchain transactions occur.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © 2026 PRAMAAN — Hackathon Prototype. Not affiliated with any real institution.
      </div>
    </footer>
  );
}
