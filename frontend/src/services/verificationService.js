import { api } from "../api";

// Real verification against the public GET /api/v1/verify/{credential_id}
// endpoint. The staged UI reveal below is presentational only — the
// underlying pass/fail values come entirely from the backend's response,
// nothing is simulated.
export const VERIFICATION_STAGES = [
  "Looking up credential",
  "Checking issuing institution",
  "Verifying integrity hash",
  "Checking blockchain anchor",
  "Checking credential status",
];

function mapOutcome(result) {
  if (result.status === "NOT_FOUND") return "NOT_FOUND";
  if (result.status === "TAMPERED") return "TAMPERED";
  if (result.status === "REVOKED") return "REVOKED";
  if (result.status === "SUSPENDED") return "SUSPENDED";
  if (result.verified) return "VERIFIED";
  return "INVALID";
}

export const verificationService = {
  async verifyCredential(credentialId, { onStage } = {}) {
    const started = Date.now();
    // Kick off the real request immediately.
    const resultPromise = api.verifyCredential(credentialId).catch((err) => ({
      credential_id: credentialId,
      verified: false,
      status: "NOT_FOUND",
      error: err.message,
      integrity: { hash_valid: false, algorithm: null, status: "NOT_FOUND" },
      signature: { status: "NOT_CONFIGURED" },
      blockchain: { status: "NOT_CONFIGURED", verified: false },
    }));

    // Reveal stages progressively for UX while we wait for the real answer.
    for (let i = 0; i < VERIFICATION_STAGES.length; i++) {
      onStage?.(VERIFICATION_STAGES[i], i);
      await new Promise((res) => setTimeout(res, 350));
    }

    const result = await resultPromise;
    const outcome = mapOutcome(result);
    const timeSec = ((Date.now() - started) / 1000).toFixed(1);

    return {
      outcome,
      credentialId: result.credential_id,
      credentialType: result.credential_type,
      issuedAt: result.issued_at,
      student: result.student,
      institution: result.institution,
      checks: {
        found: result.status !== "NOT_FOUND",
        integrity: result.integrity?.status === "VALID",
        status: result.status === "ACTIVE",
        blockchain: !!result.blockchain?.verified,
      },
      integrity: result.integrity,
      signature: result.signature,
      blockchain: result.blockchain,
      timeSec,
      raw: result,
    };
  },

  async getQr(credentialId) {
    return api.getCredentialQr(credentialId);
  },
};
