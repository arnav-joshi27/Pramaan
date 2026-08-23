import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { credentialService } from "../../services/credentialService";
import { institutionService } from "../../services/institutionService";
import PageShell from "../../components/PageShell";

const STAGES = [
  "Validating student record...",
  "Creating credential record...",
  "Generating integrity hash...",
  "Signing and issuing...",
];

export default function IssueCredential() {
  const { session } = useAuth();
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    studentId: "", credentialType: "Degree", programme: "", graduationYear: "2026", cgpa: "",
    semester: "", course: "", credits: "", grade: "",
  });
  const [preview, setPreview] = useState(false);
  const [issuing, setIssuing] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [issued, setIssued] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { institutionService.getStudents().then(setStudents); }, [session.institutionId]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const selectedStudent = students.find((s) => s.studentId === form.studentId);

  const runIssue = async () => {
    setIssuing(true);
    setError("");
    setStageIdx(0);
    const stageTimer = setInterval(() => setStageIdx((i) => Math.min(i + 1, STAGES.length - 1)), 400);
    try {
      const credentialData = {
        student_name: selectedStudent?.studentName,
        programme: form.programme,
        graduation_year: form.graduationYear,
        cgpa: form.cgpa || undefined,
        semesters: form.credentialType === "Transcript" && form.course
          ? [{ semester: form.semester, course: form.course, credits: form.credits, grade: form.grade }]
          : undefined,
      };
      const credential = await credentialService.issueCredential({
        studentId: form.studentId,
        institutionId: session.institutionId,
        credentialType: form.credentialType,
        credentialData,
      });
      setIssued(credential);
    } catch (err) {
      setError(err.message);
    } finally {
      clearInterval(stageTimer);
      setIssuing(false);
    }
  };

  const reset = () => {
    setIssued(null);
    setPreview(false);
    setError("");
    setForm({ studentId: "", credentialType: "Degree", programme: "", graduationYear: "2026", cgpa: "", semester: "", course: "", credits: "", grade: "" });
  };

  return (
    <PageShell className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold mb-1">Issue Credential</h1>
      <p className="text-slate-400 text-sm mb-8">Create and digitally sign a new academic credential for a student at {session.institution?.name || "your institution"}.</p>

      {issued ? (
        <div className="glass-card p-10 text-center">
          <CheckCircle2 className="mx-auto text-emerald-400 mb-4" size={48} />
          <h2 className="font-display text-xl font-semibold mb-2">Credential Issued Successfully</h2>
          <p className="text-sm text-slate-400 mb-6">{issued.title} — {issued.credentialId}</p>
          <button onClick={reset} className="btn-primary px-6 py-2.5 text-sm">Issue Another Credential</button>
        </div>
      ) : issuing ? (
        <div className="glass-card p-10">
          <div className="space-y-3 max-w-md mx-auto">
            {STAGES.map((s, i) => (
              <div key={s} className={`flex items-center gap-3 text-sm ${i > stageIdx ? "text-slate-600" : i === stageIdx ? "text-cyan-300" : "text-emerald-400"}`}>
                {i < stageIdx ? <CheckCircle2 size={16} /> : i === stageIdx ? <Loader2 size={16} className="animate-spin" /> : <div className="w-4 h-4 rounded-full border border-slate-700" />}
                {s}
              </div>
            ))}
          </div>
        </div>
      ) : !preview ? (
        <form onSubmit={(e) => { e.preventDefault(); setPreview(true); }} className="glass-card p-8 space-y-5">
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Student</label>
            <select required value={form.studentId} onChange={set("studentId")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm">
              <option value="">Select a student…</option>
              {students.map((s) => (
                <option key={s.studentId} value={s.studentId}>{s.studentName} — {s.rollNumber} ({s.programme})</option>
              ))}
            </select>
            {students.length === 0 && <p className="text-[11px] text-amber-300 mt-1">No students found for this institution yet — add one under Students.</p>}
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Credential Type</label>
            <select value={form.credentialType} onChange={set("credentialType")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm">
              <option>Degree</option><option>Transcript</option><option>Migration Certificate</option>
            </select>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="text-xs text-slate-400 mb-1 block">Programme</label><input required value={form.programme} onChange={set("programme")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Graduation Year</label><input value={form.graduationYear} onChange={set("graduationYear")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">CGPA</label><input value={form.cgpa} onChange={set("cgpa")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
          </div>

          {form.credentialType === "Transcript" && (
            <div className="grid sm:grid-cols-4 gap-4 border-t border-white/10 pt-4">
              <div><label className="text-xs text-slate-400 mb-1 block">Semester</label><input value={form.semester} onChange={set("semester")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Course</label><input value={form.course} onChange={set("course")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Credits</label><input value={form.credits} onChange={set("credits")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
              <div><label className="text-xs text-slate-400 mb-1 block">Grade</label><input value={form.grade} onChange={set("grade")} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm" /></div>
            </div>
          )}

          <button type="submit" disabled={!form.studentId} className="btn-primary w-full py-3 text-sm disabled:opacity-50">Preview Credential</button>
        </form>
      ) : (
        <div className="glass-card p-8">
          <h2 className="font-display font-semibold mb-4 text-cyan-300">Preview</h2>
          <dl className="grid sm:grid-cols-2 gap-4 text-sm mb-6">
            <div><dt className="text-slate-500 text-xs">Student</dt><dd>{selectedStudent?.studentName}</dd></div>
            <div><dt className="text-slate-500 text-xs">Type</dt><dd>{form.credentialType}</dd></div>
            <div><dt className="text-slate-500 text-xs">Programme</dt><dd>{form.programme}</dd></div>
            <div><dt className="text-slate-500 text-xs">Graduation Year</dt><dd>{form.graduationYear}</dd></div>
            <div><dt className="text-slate-500 text-xs">CGPA</dt><dd>{form.cgpa || "—"}</dd></div>
            <div><dt className="text-slate-500 text-xs">Institution</dt><dd>{session.institution?.name}</dd></div>
          </dl>
          {error && <p className="text-xs text-red-400 mb-4">{error}</p>}
          <div className="flex gap-3">
            <button onClick={() => setPreview(false)} className="btn-outline flex-1 py-3 text-sm">Back to Edit</button>
            <button onClick={runIssue} className="btn-primary flex-1 py-3 text-sm">Issue Credential</button>
          </div>
        </div>
      )}
    </PageShell>
  );
}
