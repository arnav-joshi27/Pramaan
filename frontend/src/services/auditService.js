import { api } from "../api";

// Real audit trail via GET /api/v1/audit-events.
// NOTE: the backend restricts this endpoint to SYSTEM_ADMIN users only.
// Institution admins will get a 403 — surfaced here as an empty, explained
// result rather than fabricated log entries.
export const auditService = {
  async getLogs() {
    try {
      return await api.listAuditEvents();
    } catch (err) {
      return { error: err.message, items: [] };
    }
  },
};
