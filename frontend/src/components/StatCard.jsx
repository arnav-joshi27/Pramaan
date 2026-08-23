export default function StatCard({ icon: Icon, label, value, tone = "cyan" }) {
  const toneMap = {
    cyan: "text-cyan-300 bg-cyan-400/10",
    green: "text-emerald-300 bg-emerald-400/10",
    violet: "text-violet-300 bg-violet-400/10",
    amber: "text-amber-300 bg-amber-400/10",
  };
  return (
    <div className="glass-card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${toneMap[tone]}`}>
        <Icon size={20} />
      </div>
      <div>
        <div className="text-2xl font-display font-bold">{value}</div>
        <div className="text-xs text-slate-400">{label}</div>
      </div>
    </div>
  );
}
