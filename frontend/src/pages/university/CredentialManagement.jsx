import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { credentialService } from "../../services/credentialService";
import PageShell from "../../components/PageShell";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";

export default function CredentialManagement() {
  const { session } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [confirm, setConfirm] = useState(null); // { credential, action }

  const load = () => credentialService.getAll().then(setCredentials);
  useEffect(() => { load(); }, [session.institutionId]);

  const runAction = async () => {
    const { credential, action } = confirm;
    if (action === "Suspend") await credentialService.updateStatus(credential.id, "SUSPENDED", "Suspended by issuing institution.");
    if (action === "Revoke") await credentialService.updateStatus(credential.id, "REVOKED", "Revoked by issuing institution.");
    if (action === "Reactivate") await credentialService.updateStatus(credential.id, "ACTIVE", "Reactivated by issuing institution.");
    setConfirm(null);
    load();
  };

  return (
    <PageShell>
      <h1 className="font-display text-2xl font-bold mb-1">Credential Management</h1>
      <p className="text-slate-400 text-sm mb-6">View, suspend, revoke or reactivate issued credentials.</p>

      <div className="glass-card p-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 border-b border-white/10">
              <th className="p-3 font-medium">Credential ID</th>
              <th className="p-3 font-medium">Student</th>
              <th className="p-3 font-medium">Type</th>
              <th className="p-3 font-medium">Issued</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Blockchain</th>
              <th className="p-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {credentials.map((c) => (
              <tr key={c.id} className="border-b border-white/5">
                <td className="p-3 font-mono text-xs">{c.credentialId}</td>
                <td className="p-3">{c.studentName}</td>
                <td className="p-3 text-slate-400">{c.type}</td>
                <td className="p-3 text-slate-400">{c.issueDate}</td>
                <td className="p-3"><StatusBadge status={c.status} /></td>
                <td className="p-3"><span className="badge status-pending">Not Configured</span></td>
                <td className="p-3">
                  <div className="flex gap-2">
                    {c.status !== "SUSPENDED" && c.status !== "REVOKED" && (
                      <button onClick={() => setConfirm({ credential: c, action: "Suspend" })} className="text-xs text-amber-300 hover:underline">Suspend</button>
                    )}
                    {c.status !== "REVOKED" && (
                      <button onClick={() => setConfirm({ credential: c, action: "Revoke" })} className="text-xs text-red-400 hover:underline">Revoke</button>
                    )}
                    {c.status !== "ACTIVE" && (
                      <button onClick={() => setConfirm({ credential: c, action: "Reactivate" })} className="text-xs text-emerald-300 hover:underline">Reactivate</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {credentials.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No credentials issued yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {confirm && (
        <Modal open onClose={() => setConfirm(null)} title={`Confirm ${confirm.action}`}>
          <p className="text-sm text-slate-300 mb-6">
            Are you sure you want to <span className="font-semibold">{confirm.action.toLowerCase()}</span> credential{" "}
            <span className="font-mono text-xs">{confirm.credential.credentialId}</span> for {confirm.credential.studentName}?
          </p>
          <div className="flex gap-3">
            <button onClick={() => setConfirm(null)} className="btn-outline flex-1 py-2.5 text-sm">Cancel</button>
            <button onClick={runAction} className={`flex-1 py-2.5 text-sm rounded-lg ${confirm.action === "Revoke" ? "btn-danger" : "btn-primary"}`}>Confirm {confirm.action}</button>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}
