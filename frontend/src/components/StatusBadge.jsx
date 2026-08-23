import { CheckCircle2, AlertTriangle, XCircle, Clock, Copy } from "lucide-react";

const MAP = {
  ACTIVE: { cls: "status-active", icon: CheckCircle2, label: "Active" },
  SUSPENDED: { cls: "status-suspended", icon: AlertTriangle, label: "Suspended" },
  REVOKED: { cls: "status-revoked", icon: XCircle, label: "Revoked" },
  SUPERSEDED: { cls: "status-superseded", icon: Copy, label: "Superseded" },
  PENDING: { cls: "status-pending", icon: Clock, label: "Pending" },
  APPROVED: { cls: "status-active", icon: CheckCircle2, label: "Approved" },
  DENIED: { cls: "status-revoked", icon: XCircle, label: "Denied" },
  SUCCESS: { cls: "status-active", icon: CheckCircle2, label: "Success" },
  VERIFIED: { cls: "status-active", icon: CheckCircle2, label: "Verified" },
  FAILED: { cls: "status-revoked", icon: XCircle, label: "Failed" },
};

export default function StatusBadge({ status }) {
  const cfg = MAP[status] || MAP.PENDING;
  const Icon = cfg.icon;
  return (
    <span className={`badge ${cfg.cls}`}>
      <Icon size={12} />
      {cfg.label}
    </span>
  );
}
