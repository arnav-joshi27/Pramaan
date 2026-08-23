import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    authService.restoreSession().then((s) => {
      if (mounted) {
        setSession(s);
        setLoading(false);
      }
    });
    const onUnauthorized = () => setSession(null);
    window.addEventListener("pramaan:unauthorized", onUnauthorized);
    return () => {
      mounted = false;
      window.removeEventListener("pramaan:unauthorized", onUnauthorized);
    };
  }, []);

  const login = async (email, password) => {
    const s = await authService.login(email, password);
    setSession(s);
    return s;
  };

  const registerStudent = async (payload) => {
    const s = await authService.registerStudent(payload);
    setSession(s);
    return s;
  };

  const logout = () => {
    authService.logout();
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, loading, login, registerStudent, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
