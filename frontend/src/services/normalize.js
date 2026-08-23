import { api } from "../api";

// ---------------------------------------------------------------------------
// Real-backend adapter layer.
//
// The backend (see app/schemas/*.py) returns terse, machine-shaped records
// (student_id, institution_id, credential_type, credential_data, ...).
// The functions below translate those REAL records into the richer shape
// the UI components expect (studentName, type, title, institution, ...)
// without inventing any values that the backend did not actually return.
// Fields the backend does not track (e.g. a blockchain anchor reference,
// a DID trust registry) are left explicitly null/empty and the UI shows a
// truthful "not available / not configured" state instead of fake data.
// ---------------------------------------------------------------------------

export const CREDENTIAL_TYPE_LABEL = {
  DEGREE: "Degree",
  TRANSCRIPT: "Transcript",
  MIGRATION_CERTIFICATE: "Migration Certificate",
};

export const CREDENTIAL_TITLE = {
  DEGREE: "Degree Certificate",
  TRANSCRIPT: "Official Transcript",
  MIGRATION_CERTIFICATE: "Migration Certificate",
};

// Reverse map used by the "Issue Credential" form (UI label -> backend enum)
export const CREDENTIAL_TYPE_CODE = {
  Degree: "DEGREE",
  Transcript: "TRANSCRIPT",
  "Migration Certificate": "MIGRATION_CERTIFICATE",
};

let institutionCache = null;
let institutionCacheAt = 0;

export async function getInstitutionsMap(force = false) {
  const stale = Date.now() - institutionCacheAt > 60_000;
  if (!institutionCache || force || stale) {
    const list = await api.listInstitutions();
    institutionCache = Object.fromEntries(list.map((i) => [i.id, i]));
    institutionCacheAt = Date.now();
  }
  return institutionCache;
}

export function fmtDate(iso) {
  if (!iso) return "";
  return String(iso).slice(0, 10);
}

export async function normalizeCredential(c) {
  const insts = await getInstitutionsMap();
  const inst = insts[c.institution_id];
  const data = c.credential_data || {};

  const statusHistory = [
    {
      date: fmtDate(c.issued_at),
      status: "ISSUED",
      note: "Credential issued and digitally signed by the issuing institution.",
    },
  ];
  if (c.status !== "ACTIVE" && c.status_changed_at) {
    statusHistory.push({
      date: fmtDate(c.status_changed_at),
      status: c.status,
      note: c.status_reason || `Status changed to ${c.status}.`,
    });
  }

  return {
    // identity
    id: c.credential_id,
    credentialId: c.credential_id,
    dbId: c.id,
    studentId: c.student_id,
    institutionId: c.institution_id,
    // display
    studentName: data.student_name || "",
    type: CREDENTIAL_TYPE_LABEL[c.credential_type] || c.credential_type,
    credentialType: c.credential_type,
    title: CREDENTIAL_TITLE[c.credential_type] || c.credential_type,
    institution: inst?.name || "Unknown institution",
    institutionCode: inst?.code || "",
    programme: data.programme || "",
    graduationYear: data.graduation_year || "",
    cgpa: data.cgpa || "",
    semesters: Array.isArray(data.semesters) ? data.semesters : [],
    issueDate: fmtDate(c.issued_at),
    // status / integrity — all real backend fields
    status: c.status,
    statusReason: c.status_reason || "",
    hash: c.integrity_hash,
    hashAlgorithm: c.hash_algorithm,
    statusHistory,
    sharingHistory: [], // populated on demand from real consent records — see consentService
    raw: c,
  };
}

export async function normalizeCredentials(list) {
  return Promise.all(list.map(normalizeCredential));
}

export function normalizeStudent(s) {
  return {
    id: s.id,
    studentId: s.id,
    userId: s.user_id,
    institutionId: s.institution_id,
    rollNumber: s.roll_number,
    registrationNumber: s.registration_number,
    programme: s.program,
    department: s.department,
    graduationYear: s.graduation_year,
    // NOTE: the backend's Student record does not expose the person's name —
    // that lives on the User model behind a separate, admin-only endpoint.
    // Rather than fabricate a name we surface the roll number as the label.
    studentName: `Student ${s.roll_number}`,
  };
}
