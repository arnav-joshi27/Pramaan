import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";
import { Users, FileCheck2, Ban, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { credentialService } from "../../services/credentialService";
import { institutionService } from "../../services/institutionService";
import PageShell from "../../components/PageShell";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";

const COLORS = ["#22e08a", "#ffb020", "#ff4d6d"];

export default function UniversityDashboard() {
  const { session } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    Promise.all([credentialService.getAll(), institutionService.getStudents()]).then(
      async ([credentials, students]) => {
        setRecent(credentials.slice(0, 5));
        setStats(await institutionService.getStats(credentials, students));
      }
    );
  }, [session.institutionId]);

  const pieData = stats ? [
    { name: "Active", value: stats.activeCredentials },
    { name: "Suspended", value: stats.suspended },
    { name: "Revoked", value: stats.revoked },
  ] : [];

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold">{session.institution?.name || "University"} Dashboard</h1>
          <p className="text-slate-400 text-sm">Issue, manage and revoke academic credentials.</p>
        </div>
        <Link to="/university/issue" className="btn-primary px-5 py-2.5 text-sm">Issue New Credential</Link>
      </div>

      {stats && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard icon={Users} label="Students" value={stats.totalStudents.toLocaleString()} tone="cyan" />
          <StatCard icon={FileCheck2} label="Credentials Issued" value={stats.credentialsIssued.toLocaleString()} tone="green" />
          <StatCard icon={ShieldAlert} label="Suspended" value={stats.suspended} tone="amber" />
          <StatCard icon={Ban} label="Revoked" value={stats.revoked} tone="violet" />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="font-display font-semibold mb-4">Recently Issued Credentials</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-white/10">
                  <th className="pb-2 font-medium">Credential ID</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Issued</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((c) => (
                  <tr key={c.id} className="border-b border-white/5">
                    <td className="py-3 font-mono text-xs">{c.credentialId}</td>
                    <td className="py-3 text-slate-400">{c.type}</td>
                    <td className="py-3"><StatusBadge status={c.status} /></td>
                    <td className="py-3 text-slate-400">{c.issueDate}</td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr><td colSpan={4} className="py-6 text-center text-slate-500">No credentials issued yet — try Issue New Credential.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-display font-semibold mb-4">Credential Status</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            <Link to="/university/credentials" className="block text-center btn-outline py-2 text-xs">Manage Credentials</Link>
            <Link to="/university/students" className="block text-center btn-outline py-2 text-xs">Manage Students</Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
