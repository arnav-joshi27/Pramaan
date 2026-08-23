import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import PageShell from "../components/PageShell";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", organization: "", message: "" });
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    // SIMULATED — no real email service is connected in this prototype.
    setSent(true);
  };

  return (
    <PageShell className="max-w-2xl">
      <div className="text-center mb-10">
        <p className="text-cyan-300 text-xs font-semibold tracking-[0.2em] mb-3">GET IN TOUCH</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Contact Us</h1>
        <p className="text-slate-400 mt-3">Questions about the platform? Reach out — this demo form doesn't send real email.</p>
      </div>

      <div className="glass-card p-8">
        {sent ? (
          <div className="text-center py-10">
            <CheckCircle2 className="mx-auto text-emerald-400 mb-4" size={44} />
            <h2 className="font-display text-xl font-semibold mb-1">Message sent successfully</h2>
            <p className="text-sm text-slate-400">This is a simulated confirmation — no email was actually sent.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" placeholder="Your name" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Email</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" placeholder="you@example.com" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Organization</label>
              <input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" placeholder="University / Company" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Message</label>
              <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" placeholder="How can we help?" />
            </div>
            <button type="submit" className="btn-primary w-full py-3 text-sm inline-flex items-center justify-center gap-2">
              <Mail size={16} /> Send Message
            </button>
          </form>
        )}
      </div>
    </PageShell>
  );
}
