import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";
import { institutionService } from "../../services/institutionService";
import { credentialService } from "../../services/credentialService";
import { useAuth } from "../../context/AuthContext";
import PageShell from "../../components/PageShell";
import Modal from "../../components/Modal";

export default function StudentManagement() {
  const { session } = useAuth();
  const [students, setStudents] = useState([]);
  const [credentialCounts, setCredentialCounts] = useState({});
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ userId: "", rollNumber: "", registrationNumber: "", program: "", department: "", graduationYear: "2027" });
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([institutionService.getStudents(), credentialService.getAll()]).then(([s, creds]) => {
      setStudents(s);
      const counts = {};
      creds.forEach((c) => { counts[c.studentId] = (counts[c.studentId] || 0) + 1; });
      setCredentialCounts(counts);
      setLoading(false);
    });
  };
  useEffect(() => { load(); }, []);

  const submitAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await institutionService.createStudent({
        user_id: form.userId,
        institution_id: session.institutionId,
        roll_number: form.rollNumber,
        registration_number: form.registrationNumber,
        program: form.program,
        department: form.department,
        graduation_year: Number(form.graduationYear),
      });
      setAdding(false);
      setForm({ userId: "", rollNumber: "", registrationNumber: "", program: "", department: "", graduationYear: "2027" });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  let filtered = students.filter((s) =>
    s.studentName.toLowerCase().includes(query.toLowerCase()) ||
    s.rollNumber.toLowerCase().includes(query.toLowerCase()) ||
    s.registrationNumber.toLowerCase().includes(query.toLowerCase())
  );
  filtered = [...filtered].sort((a, b) => sortAsc ? a.studentName.localeCompare(b.studentName) : b.studentName.localeCompare(a.studentName));

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Students</h1>
      <p className="text-slate-400 text-sm mb-6">
        Students associated with your institution. Names are derived from roll number since the account holder's
        personal name is not exposed by the students API.
      </p>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by roll no. or registration no..."
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2.5 text-sm" />
        </div>
        <button onClick={() => setSortAsc((v) => !v)} className="btn-outline px-4 py-2.5 text-sm">Sort {sortAsc ? "A→Z" : "Z→A"}</button>
        <button onClick={() => setAdding(true)} className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5"><Plus size={15} /> Add Student</button>
      </div>

      <div className="glass-card p-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-white/10">
              <th className="p-3 font-medium">Roll No.</th>
              <th className="p-3 font-medium">Registration No.</th>
              <th className="p-3 font-medium">Programme</th>
              <th className="p-3 font-medium">Department</th>
              <th className="p-3 font-medium">Grad. Year</th>
              <th className="p-3 font-medium">Credentials</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.studentId} onClick={() => setSelected(s)} className="border-b border-white/5 hover:bg-white/5 cursor-pointer">
                <td className="p-3">{s.rollNumber}</td>
                <td className="p-3 text-slate-400">{s.registrationNumber}</td>
                <td className="p-3 text-slate-400">{s.programme}</td>
                <td className="p-3 text-slate-400">{s.department}</td>
                <td className="p-3 text-slate-400">{s.graduationYear}</td>
                <td className="p-3 text-slate-400">{credentialCounts[s.studentId] || 0}</td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-500">No students match your search.</td></tr>}
            {loading && <tr><td colSpan={6} className="p-6 text-center text-slate-500">Loading…</td></tr>}
          </tbody>
        </table>
      </div>

      {selected && (
        <Modal open onClose={() => setSelected(null)} title={selected.studentName}>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-slate-500 text-xs">Roll Number</dt><dd>{selected.rollNumber}</dd></div>
            <div><dt className="text-slate-500 text-xs">Registration Number</dt><dd>{selected.registrationNumber}</dd></div>
            <div><dt className="text-slate-500 text-xs">Programme</dt><dd>{selected.programme}</dd></div>
            <div><dt className="text-slate-500 text-xs">Department</dt><dd>{selected.department}</dd></div>
            <div><dt className="text-slate-500 text-xs">Graduation Year</dt><dd>{selected.graduationYear}</dd></div>
            <div><dt className="text-slate-500 text-xs">Credentials Issued</dt><dd>{credentialCounts[selected.studentId] || 0}</dd></div>
          </dl>
        </Modal>
      )}

      {adding && (
        <Modal open onClose={() => setAdding(false)} title="Add Student Record">
          <form onSubmit={submitAdd} className="space-y-4">
            <p className="text-xs text-slate-500">
              The student must already have a PRAMAAN account (created via public registration) before you can attach
              a student record to it — enter their account's User ID below.
            </p>
            <div><label className="text-xs text-slate-400 mb-1 block">Student User ID</label><input required value={form.userId} onChange={(e) => setForm((f) => ({ ...f, userId: e.target.value }))} placeholder="UUID from their registered account" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm font-mono" /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="text-xs text-slate-400 mb-1 block">Roll Number</label><input required value={form.rollNumber} onChange={(e) => setForm((f) => ({ ...f, rollNumber: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Registration Number</label><input required value={form.registrationNumber} onChange={(e) => setForm((f) => ({ ...f, registrationNumber: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Programme</label><input required value={form.program} onChange={(e) => setForm((f) => ({ ...f, program: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Department</label><input required value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Graduation Year</label><input required value={form.graduationYear} onChange={(e) => setForm((f) => ({ ...f, graduationYear: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button type="submit" className="btn-primary w-full py-3 text-sm">Add Student</button>
          </form>
        </Modal>
      )}
    </PageShell>
  );
}
