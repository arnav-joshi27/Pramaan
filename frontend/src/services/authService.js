import { api } from "../api";

// Real authentication against POST /api/v1/auth/login + GET /api/v1/auth/me.
// No demo/fake accounts — every session here is a genuine backend session.

const ROLE_MAP = {
  STUDENT: "student",
  INSTITUTION_ADMIN: "university",
  VERIFIER: "verifier",
  SYSTEM_ADMIN: "admin",
};

export async function buildSession(user) {
  let studentProfile = null;
  let institution = null;

  if (user.role === "STUDENT") {
    try {
      const list = await api.listStudents(); // backend scopes this to the caller's own profile
      studentProfile = list[0] || null;
    } catch {
      studentProfile = null;
    }
  }

  if (user.institution_id) {
    try {
      const insts = await api.listInstitutions();
      institution = insts.find((i) => i.id === user.institution_id) || null;
    } catch {
      institution = null;
    }
  }

  return {
    id: user.id,
    userId: user.id,
    name: user.full_name,
    email: user.email,
    role: ROLE_MAP[user.role] || String(user.role || "").toLowerCase(),
    backendRole: user.role,
    isActive: user.is_active,
    institutionId: user.institution_id || null,
    institution,
    studentId: studentProfile?.id || null,
    studentProfile,
  };
}

export const authService = {
  async login(email, password) {
    const { access_token } = await api.login(email, password);
    api.setToken(access_token);
    const user = await api.me();
    return buildSession(user);
  },

  async registerStudent({ email, password, full_name }) {
    await api.registerStudent({ email, password, full_name });
    // Public registration only creates the account; sign in immediately after.
    return authService.login(email, password);
  },

  async restoreSession() {
    const token = api.getToken();
    if (!token) return null;
    try {
      const user = await api.me();
      return buildSession(user);
    } catch {
      api.clearToken();
      return null;
    }
  },

  logout() {
    api.clearToken();
  },
};
