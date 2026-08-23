import { Navigate, Link } from "react-router-dom";
import { ShieldOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const HOME_PATH = { student: "/student/dashboard", university: "/university/dashboard", verifier: "/verifier/portal", admin: "/" };
const ROLE_LABEL = { student: "Student", university: "Institution", verifier: "Verifier", admin: "Admin" };

function Unauthorized({ session, requiredRole }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="glass max-w-md w-full p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-red-400/10 text-red-300 flex items-center justify-center mx-auto mb-4">
          <ShieldOff size={24} />
        </div>
        <h1 className="font-display text-lg font-semibold mb-2">Access Denied</h1>
        <p className="text-sm text-slate-400 mb-6">
          Your account ({ROLE_LABEL[session.role] || session.role}) does not have access to the {ROLE_LABEL[requiredRole] || requiredRole} portal.
        </p>
        <Link to={HOME_PATH[session.role] || "/"} className="btn-primary px-5 py-2.5 text-sm inline-block">
          Go to My Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function ProtectedRoute({ role, children }) {
  const { session, loading } = useAuth();
  if (loading) return null;
  // Not authenticated at all — the backend has never issued this session,
  // so send them to sign in.
  if (!session) return <Navigate to="/login" replace />;
  // Authenticated, but the backend-verified role (from /auth/me) doesn't
  // match this route's required role — show an explicit denial instead of
  // a silent redirect, and never grant access.
  if (session.role !== role) return <Unauthorized session={session} requiredRole={role} />;
  return children;
}
