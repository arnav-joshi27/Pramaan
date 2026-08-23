// Thin wrapper around the EXISTING Pramaan backend API.
// No new endpoints are invented here - every path/field below matches
// the backend exactly (see app/api/*.py and app/schemas/*.py).

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  // Fail loudly during development rather than silently calling
  // "undefined/api/v1/..." which produces a confusing network error.
  // eslint-disable-next-line no-console
  console.error(
    "VITE_API_URL is not configured. Set it in frontend/.env and restart `npm run dev`."
  );
}

function getToken() {
  return localStorage.getItem("pramaan_token");
}

function setToken(token) {
  localStorage.setItem("pramaan_token", token);
}

function clearToken() {
  localStorage.removeItem("pramaan_token");
}

function handleUnauthorized() {
  clearToken();
  window.dispatchEvent(new CustomEvent("pramaan:unauthorized"));
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  if (!API_URL) {
    throw new Error(
      "Backend URL is not configured (VITE_API_URL is missing). Check frontend/.env."
    );
  }

  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    // fetch() itself throws (rather than resolving with a bad status) when
    // the request never reaches the server: backend down, wrong host/port,
    // or a CORS preflight rejection. Surface an actionable message instead
    // of the raw "Failed to fetch".
    throw new Error(
      `Could not reach the backend at ${API_URL}. Confirm it is running and that its CORS settings allow this origin. (${networkErr.message})`
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      handleUnauthorized();
    }

    const backendDetail = data && (data.detail || data.message);
    const statusFallback = {
      401: "Invalid credentials or session expired. Please log in again.",
      403: "You do not have permission to perform this action.",
      404: "The requested item was not found.",
      409: "This conflicts with existing data.",
      422: "The submitted data was invalid.",
      500: "The server encountered an error. Please try again.",
    }[res.status];

    const detail = backendDetail || statusFallback || `Request failed (${res.status})`;
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }

  return data;
}

export const api = {
  // POST /api/v1/auth/login  -> { access_token, token_type }
  login: (email, password) =>
    request("/api/v1/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),

  // POST /api/v1/auth/register -> UserResponse
  // Public registration is restricted by the backend to STUDENT accounts.
  registerStudent: ({ email, password, full_name }) =>
    request("/api/v1/auth/register", {
      method: "POST",
      body: { email, password, full_name, role: "STUDENT" },
      auth: false,
    }),

  // GET /api/v1/auth/me -> UserResponse
  me: () => request("/api/v1/auth/me"),

  // GET /api/v1/credentials -> list of CredentialResponse (scoped by role on backend)
  listCredentials: () => request("/api/v1/credentials"),

  // GET /api/v1/credentials/{credential_id} -> CredentialResponse
  getCredential: (credentialId) =>
    request(`/api/v1/credentials/${encodeURIComponent(credentialId)}`),

  // POST /api/v1/credentials -> CredentialResponse
  // body: { student_id, institution_id, credential_type, credential_data }
  issueCredential: (payload) =>
    request("/api/v1/credentials", { method: "POST", body: payload }),

  updateCredential: (credentialId, payload) =>
    request(`/api/v1/credentials/${encodeURIComponent(credentialId)}`, {
      method: "PUT",
      body: payload,
    }),

  suspendCredential: (credentialId, reason) =>
    request(`/api/v1/credentials/${encodeURIComponent(credentialId)}/suspend`, {
      method: "POST",
      body: { reason },
    }),

  reactivateCredential: (credentialId, reason) =>
    request(`/api/v1/credentials/${encodeURIComponent(credentialId)}/reactivate`, {
      method: "POST",
      body: { reason },
    }),

  revokeCredential: (credentialId, reason) =>
    request(`/api/v1/credentials/${encodeURIComponent(credentialId)}/revoke`, {
      method: "POST",
      body: { reason },
    }),

  // GET /api/v1/verify/{credential_id} -> VerificationResponse (public, no auth)
  verifyCredential: (credentialId) =>
    request(`/api/v1/verify/${encodeURIComponent(credentialId)}`, { auth: false }),

  // GET /api/v1/credentials/{credential_id}/qr -> verification URL payload
  getCredentialQr: (credentialId) =>
    request(`/api/v1/credentials/${encodeURIComponent(credentialId)}/qr`, {
      auth: false,
    }),

  // GET /api/v1/institutions -> list of InstitutionResponse
  listInstitutions: () => request("/api/v1/institutions", { auth: false }),

  // GET /api/v1/students -> list of StudentResponse (scoped by role on backend)
  listStudents: () => request("/api/v1/students"),

  // POST /api/v1/students -> StudentResponse
  createStudent: (payload) =>
    request("/api/v1/students", { method: "POST", body: payload }),

  // GET /api/v1/consents -> list of ConsentResponse
  listConsents: () => request("/api/v1/consents"),

  // POST /api/v1/consents -> ConsentResponse
  grantConsent: (payload) =>
    request("/api/v1/consents", { method: "POST", body: payload }),

  revokeConsent: (consentId) =>
    request(`/api/v1/consents/${encodeURIComponent(consentId)}/revoke`, {
      method: "POST",
    }),

  // GET /api/v1/audit-events -> list of AuditEventResponse (system admin only)
  listAuditEvents: () => request("/api/v1/audit-events"),

  setToken,
  getToken,
  clearToken,
};
