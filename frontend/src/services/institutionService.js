import { api } from "../api";
import { normalizeStudent } from "./normalize";

// Real institution-facing data: student roster + derived stats.
// GET /api/v1/students is scoped server-side to the caller's institution.
export const institutionService = {
  async getStudents() {
    const list = await api.listStudents();
    return list.map(normalizeStudent);
  },

  async createStudent(payload) {
    // payload: { user_id, institution_id, roll_number, registration_number, program, department, graduation_year }
    const s = await api.createStudent(payload);
    return normalizeStudent(s);
  },

  // Real, derived-from-backend stats (no fabricated numbers).
  async getStats(credentials, students) {
    return {
      totalStudents: students.length,
      credentialsIssued: credentials.length,
      activeCredentials: credentials.filter((c) => c.status === "ACTIVE").length,
      suspended: credentials.filter((c) => c.status === "SUSPENDED").length,
      revoked: credentials.filter((c) => c.status === "REVOKED").length,
    };
  },
};
