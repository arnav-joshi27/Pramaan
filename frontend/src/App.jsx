import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import Features from "./pages/Features";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";

import StudentDashboard from "./pages/student/StudentDashboard";
import MyCredentials from "./pages/student/MyCredentials";
import CredentialDetails from "./pages/student/CredentialDetails";
import StudentRequests from "./pages/student/StudentRequests";
import StudentActivity from "./pages/student/StudentActivity";
import StudentWallet from "./pages/student/StudentWallet";
import StudentSettings from "./pages/student/StudentSettings";

import UniversityDashboard from "./pages/university/UniversityDashboard";
import IssueCredential from "./pages/university/IssueCredential";
import StudentManagement from "./pages/university/StudentManagement";
import CredentialManagement from "./pages/university/CredentialManagement";
import TrustKeys from "./pages/university/TrustKeys";
import AuditLogs from "./pages/university/AuditLogs";
import UniversitySettings from "./pages/university/UniversitySettings";

import VerifierPortal from "./pages/verifier/VerifierPortal";
import VerificationFlow from "./pages/verifier/VerificationFlow";
import VerificationHistory from "./pages/verifier/VerificationHistory";
import VerifierSettings from "./pages/verifier/VerifierSettings";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/features" element={<Features />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />

              <Route path="/student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
              <Route path="/student/credentials" element={<ProtectedRoute role="student"><MyCredentials /></ProtectedRoute>} />
              <Route path="/student/credentials/:id" element={<ProtectedRoute role="student"><CredentialDetails /></ProtectedRoute>} />
              <Route path="/student/requests" element={<ProtectedRoute role="student"><StudentRequests /></ProtectedRoute>} />
              <Route path="/student/activity" element={<ProtectedRoute role="student"><StudentActivity /></ProtectedRoute>} />
              <Route path="/student/wallet" element={<ProtectedRoute role="student"><StudentWallet /></ProtectedRoute>} />
              <Route path="/student/settings" element={<ProtectedRoute role="student"><StudentSettings /></ProtectedRoute>} />

              <Route path="/university/dashboard" element={<ProtectedRoute role="university"><UniversityDashboard /></ProtectedRoute>} />
              <Route path="/university/students" element={<ProtectedRoute role="university"><StudentManagement /></ProtectedRoute>} />
              <Route path="/university/credentials" element={<ProtectedRoute role="university"><CredentialManagement /></ProtectedRoute>} />
              <Route path="/university/issue" element={<ProtectedRoute role="university"><IssueCredential /></ProtectedRoute>} />
              <Route path="/university/trust" element={<ProtectedRoute role="university"><TrustKeys /></ProtectedRoute>} />
              <Route path="/university/audit" element={<ProtectedRoute role="university"><AuditLogs /></ProtectedRoute>} />
              <Route path="/university/settings" element={<ProtectedRoute role="university"><UniversitySettings /></ProtectedRoute>} />

              <Route path="/verifier/portal" element={<ProtectedRoute role="verifier"><VerifierPortal /></ProtectedRoute>} />
              <Route path="/verifier/verify/:id" element={<ProtectedRoute role="verifier"><VerificationFlow /></ProtectedRoute>} />
              <Route path="/verifier/history" element={<ProtectedRoute role="verifier"><VerificationHistory /></ProtectedRoute>} />
              <Route path="/verifier/settings" element={<ProtectedRoute role="verifier"><VerifierSettings /></ProtectedRoute>} />

              <Route path="*" element={<Home />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
