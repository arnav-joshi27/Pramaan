import { api } from "../api";
import { normalizeCredential, normalizeCredentials, CREDENTIAL_TYPE_CODE } from "./normalize";

// Real credential service — every method calls the live FastAPI backend.
// The backend already scopes GET /credentials by the caller's role
// (student -> own credentials, institution admin -> own institution,
// system admin -> all), so no client-side filtering is required.
export const credentialService = {
  async getAll() {
    const list = await api.listCredentials();
    return normalizeCredentials(list);
  },

  // Kept for compatibility with pages that filter by student explicitly
  // (e.g. an institution admin viewing one student's record).
  async getByStudent(studentId) {
    const all = await credentialService.getAll();
    return all.filter((c) => c.studentId === studentId);
  },

  async getById(credentialId) {
    const c = await api.getCredential(credentialId);
    return normalizeCredential(c);
  },

  // payload: { studentId, institutionId, credentialType (UI label), credentialData }
  async issueCredential(payload) {
    const body = {
      student_id: payload.studentId,
      institution_id: payload.institutionId,
      credential_type: CREDENTIAL_TYPE_CODE[payload.credentialType] || payload.credentialType,
      credential_data: payload.credentialData || {},
    };
    const c = await api.issueCredential(body);
    return normalizeCredential(c);
  },

  async updateStatus(credentialId, status, reason) {
    const r = reason && reason.trim() ? reason.trim() : `Status changed to ${status}`;
    let c;
    if (status === "SUSPENDED") c = await api.suspendCredential(credentialId, r);
    else if (status === "REVOKED") c = await api.revokeCredential(credentialId, r);
    else if (status === "ACTIVE") c = await api.reactivateCredential(credentialId, r);
    else throw new Error(`Unsupported status transition: ${status}`);
    return normalizeCredential(c);
  },

  async getQr(credentialId) {
    return api.getCredentialQr(credentialId);
  },
};
