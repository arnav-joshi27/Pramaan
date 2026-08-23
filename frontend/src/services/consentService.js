import { api } from "../api";

// Real consent workflow against POST/GET /api/v1/consents.
// A "verification request" in the UI maps to a consent grant/revoke record.
export const consentService = {
  async list() {
    return api.listConsents();
  },

  async getRequestsForStudent() {
    // Backend scopes GET /consents to the caller automatically.
    return api.listConsents();
  },

  async createRequest({ verifierUserId, credentialId, purpose, expiresAt }) {
    return api.grantConsent({
      credential_id: credentialId || null,
      verifier_user_id: verifierUserId,
      purpose,
      expires_at: expiresAt || null,
    });
  },

  async revoke(consentId) {
    return api.revokeConsent(consentId);
  },
};
