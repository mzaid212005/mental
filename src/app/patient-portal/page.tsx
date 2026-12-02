"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Moon,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UserPlus,
  LogIn,
  HeartHandshake,
  Sparkles,
  LogOut,
  Copy,
  Check,
  Video,
  Lightbulb,
  Pill,
  Calendar,
  MessageSquare,
} from "lucide-react";
import ConsultationChat from "@/components/ConsultationChat";

interface PatientConsultation {
  id: string;
  patientCode: string;
  urgency: string;
  status: string;
  scheduledAt?: string | null;
  telehealthLink?: string | null;
  doctorMessage?: string | null;
  clinicalSummary?: string | null;
  treatmentPlan?: string | null;
  prescriptions?: string | null;
  suggestions?: string | null;
  followUpDate?: string | null;
  doctor?: {
    id: string;
    name: string;
    specialization?: string;
    hospital?: string;
  };
}

interface PatientInfo {
  id: string;
  patientCode: string;
  name: string;
  email: string;
  phone: string | null;
  consultations?: PatientConsultation[];
}

export default function PatientPortalPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loggedInPatient, setLoggedInPatient] = useState<PatientInfo | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [codeCopied, setCodeCopied] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regAge, setRegAge] = useState("");
  const [regGender, setRegGender] = useState("");
  const [expandedChatId, setExpandedChatId] = useState<string | null>(null);

  // Check existing session on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/patient/me");
        if (res.ok) {
          const data = await res.json();
          setLoggedInPatient({
            id: data.patient.id,
            patientCode: data.patient.patientCode,
            name: data.patient.name,
            email: data.patient.contactEmail,
            phone: data.patient.phone,
            consultations: data.patient.consultations || [],
          });
        }
      } catch {}
      setCheckingSession(false);
    })();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("/api/patient/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      localStorage.setItem("patient_session", JSON.stringify(data.patient));
      localStorage.setItem("patientCode", data.patient.patientCode);
      localStorage.setItem("patientName", data.patient.name);
      setLoggedInPatient(data.patient);
      setSuccess(`Welcome back, ${data.patient.name}!`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (regPassword !== regConfirm) {
      setError("Passwords do not match.");
      return;
    }
    if (regPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/patient/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          phone: regPhone || undefined,
          password: regPassword,
          age: regAge ? Number(regAge) : undefined,
          gender: regGender || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      localStorage.setItem("patient_session", JSON.stringify(data.patient));
      localStorage.setItem("patientCode", data.patient.patientCode);
      localStorage.setItem("patientName", data.patient.name);
      setLoggedInPatient(data.patient);
      setSuccess(
        `Account created! Your patient code is ${data.patient.patientCode}.`
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/patient/logout", { method: "POST" });
    localStorage.removeItem("patient_session");
    localStorage.removeItem("patientCode");
    localStorage.removeItem("patientName");
    setLoggedInPatient(null);
    setSuccess("");
    setError("");
  };

  const copyCode = () => {
    if (loggedInPatient) {
      navigator.clipboard.writeText(loggedInPatient.patientCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  // ── LOGGED-IN DASHBOARD ──
  if (loggedInPatient) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl space-y-6">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-600/20 border border-emerald-400/30 text-emerald-400 mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Welcome, {loggedInPatient.name}
            </h1>
            <p className="text-sm text-slate-400">
              You are signed in to Lunar Haven Patient Sanctuary
            </p>
          </div>

          {/* Patient Info Card */}
          <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
            {success && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* Patient Code Header Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/60 to-indigo-950/60 border border-blue-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                  Your Unique Patient Tracking Code
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  Verified Patient
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl sm:text-3xl font-black font-mono text-amber-300 tracking-wider">
                  {loggedInPatient.patientCode}
                </span>
                <button
                  onClick={copyCode}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-semibold transition-colors"
                >
                  {codeCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {codeCopied ? "Copied!" : "Copy Code"}
                </button>
              </div>
              <p className="text-[11px] text-slate-300">
                Attending doctors use this code to access your longitudinal assessments and deliver treatments.
              </p>
            </div>

            {/* Patient Profile Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-950/40 p-4 rounded-2xl border border-white/5">
              <div className="flex items-center gap-2.5 text-slate-300">
                <User className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Name: <strong className="text-white">{loggedInPatient.name}</strong></span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-300">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Email: <strong className="text-white">{loggedInPatient.email}</strong></span>
              </div>
              {loggedInPatient.phone && (
                <div className="flex items-center gap-2.5 text-slate-300">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Phone: <strong className="text-white">{loggedInPatient.phone}</strong></span>
                </div>
              )}
            </div>

            {/* ACTIVE TELEHEALTH SESSIONS & DOCTOR TREATMENTS */}
            {loggedInPatient.consultations && loggedInPatient.consultations.length > 0 && (
              <div className="space-y-4 pt-2 border-t border-white/10">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-blue-400" />
                  <span>Your Telehealth Appointments & Prescriptions</span>
                </h3>

                <div className="space-y-3.5">
                  {loggedInPatient.consultations.map((c) => {
                    const inAppRoomUrl = c.telehealthLink
                      ? (c.telehealthLink.startsWith("/telehealth/")
                          ? c.telehealthLink
                          : `/telehealth/${c.telehealthLink.replace(/.*meet\.jit\.si\//, "")}`)
                      : `/telehealth/LunarHaven-${c.patientCode}-${c.id.slice(-6)}`;

                    return (
                      <div
                        key={c.id}
                        className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-white/10 space-y-3.5 shadow-md"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-amber-300">{c.patientCode}</span>
                            <span className="text-xs text-slate-400 ml-2">
                              • Dr. {c.doctor?.name || "Assigned Clinician"}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              c.status === "ACCEPTED"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse"
                                : c.status === "COMPLETED"
                                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>

                        {/* Scheduled Video Call Box */}
                        {c.status === "ACCEPTED" && (
                          <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/30 space-y-2.5">
                            <div className="flex items-center gap-2 text-xs text-blue-200">
                              <Calendar className="w-4 h-4 text-blue-400" />
                              <span>
                                Scheduled: <strong>{c.scheduledAt ? new Date(c.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Time Confirmed"}</strong>
                              </span>
                            </div>
                            {c.doctorMessage && (
                              <p className="text-[11px] text-slate-300 italic">
                                "{c.doctorMessage}"
                              </p>
                            )}
                            <Link
                              href={inAppRoomUrl}
                              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-600/30 transition-all"
                            >
                              <Video className="w-3.5 h-3.5 animate-pulse" />
                              <span>🎥 Join In-App Video Call</span>
                            </Link>
                          </div>
                        )}

                        {/* Doctor's Prescribed Treatments & Suggestions */}
                        {(c.treatmentPlan || c.suggestions || c.prescriptions) && (
                          <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-2 text-xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                              Doctor's Prescriptions & Care Plan
                            </span>

                            {c.suggestions && (
                              <div className="space-y-0.5">
                                <span className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                                  <Lightbulb className="w-3 h-3" />
                                  Suggestions & Exercises:
                                </span>
                                <p className="text-slate-200 text-[11px] leading-relaxed whitespace-pre-line pl-4">
                                  {c.suggestions}
                                </p>
                              </div>
                            )}

                            {c.treatmentPlan && (
                              <div className="space-y-0.5 pt-1">
                                <span className="text-[10px] text-emerald-300 font-semibold flex items-center gap-1">
                                  <HeartHandshake className="w-3 h-3" />
                                  Treatment Plan:
                                </span>
                                <p className="text-slate-200 text-[11px] leading-relaxed whitespace-pre-line pl-4">
                                  {c.treatmentPlan}
                                </p>
                              </div>
                            )}

                            {c.prescriptions && (
                              <div className="space-y-0.5 pt-1">
                                <span className="text-[10px] text-purple-300 font-semibold flex items-center gap-1">
                                  <Pill className="w-3 h-3" />
                                  Prescriptions / Supplements:
                                </span>
                                <p className="text-slate-200 text-[11px] leading-relaxed whitespace-pre-line pl-4">
                                  {c.prescriptions}
                                </p>
                              </div>
                            )}

                            {c.followUpDate && (
                              <div className="text-[11px] text-blue-300 font-semibold pt-1">
                                📅 Next Session: {new Date(c.followUpDate).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Chat with Doctor toggle button & embedded chat */}
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => setExpandedChatId(expandedChatId === c.id ? null : c.id)}
                            className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                              expandedChatId === c.id
                                ? "bg-blue-600 text-white border-blue-400/50 shadow-md shadow-blue-600/30"
                                : "bg-slate-900 hover:bg-slate-800 text-blue-300 border-blue-500/30"
                            }`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{expandedChatId === c.id ? "Close Chat" : "💬 Chat with Doctor"}</span>
                          </button>

                          {expandedChatId === c.id && (
                            <div className="pt-3 animate-fade-in">
                              <ConsultationChat
                                consultationId={c.id}
                                roomId={c.telehealthLink?.replace(/.*meet\.jit\.si\//, "").replace(/^\/telehealth\//, "")}
                                patientCode={c.patientCode}
                                currentUserRole="PATIENT"
                                currentUserName={loggedInPatient.name}
                                title={`Chat with Dr. ${c.doctor?.name || "Attending Clinician"}`}
                                subtitle="Direct secure messaging with your assigned doctor"
                                isCompact={true}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
              <Link
                href="/consultation"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all"
              >
                <HeartHandshake className="w-4 h-4" />
                Book Consultation
              </Link>
              <Link
                href="/tools/journal"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white text-xs font-semibold transition-colors"
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                Mood Journal (Doctor Linked)
              </Link>
              <Link
                href="/assessments"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white text-xs font-semibold transition-colors"
              >
                <Moon className="w-4 h-4 text-amber-400" />
                Clinical Screening (PHQ-9/GAD-7)
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-900/80 hover:bg-red-500/10 border border-white/5 hover:border-red-500/30 text-slate-400 hover:text-red-300 text-xs font-semibold transition-all"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── LOGIN / REGISTER FORMS ──
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-400/30 text-blue-400 mx-auto">
            <Moon className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Lunar Haven</h1>
            <p className="text-sm text-slate-400">Patient Portal</p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-amber-400" />
            VTU Topic 43 • Secure Patient Portal
          </div>
        </div>

        {/* Card */}
        <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
          {/* Tab switcher */}
          <div className="flex border-b border-white/10">
            <button
              onClick={() => {
                setTab("login");
                setError("");
                setSuccess("");
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold transition-colors ${
                tab === "login"
                  ? "text-white border-b-2 border-blue-400 bg-blue-600/10"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              onClick={() => {
                setTab("register");
                setError("");
                setSuccess("");
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold transition-colors ${
                tab === "register"
                  ? "text-white border-b-2 border-emerald-400 bg-emerald-600/10"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Create Account
            </button>
          </div>

          <div className="p-7 space-y-5">
            {/* Error / Success banners */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* ── LOGIN FORM ── */}
            {tab === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 transition"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  {loading ? "Signing in…" : "Sign In to Portal"}
                </button>
                <p className="text-center text-xs text-slate-400">
                  No account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setTab("register");
                      setError("");
                    }}
                    className="text-blue-400 hover:underline font-semibold"
                  >
                    Create one free
                  </button>
                </p>
              </form>
            )}

            {/* ── REGISTER FORM ── */}
            {tab === "register" && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Full Name{" "}
                    <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Priya Sharma"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Email Address{" "}
                    <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Phone Number{" "}
                    <span className="text-slate-500 font-normal lowercase">
                      (optional — visible to your doctor)
                    </span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Age
                    </label>
                    <input
                      type="number"
                      min="13"
                      max="100"
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value)}
                      placeholder="22"
                      className="w-full px-3 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400/60 transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Gender
                    </label>
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-400/60 transition appearance-none"
                    >
                      <option value="">Prefer not to say</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Password{" "}
                    <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Confirm Password{" "}
                    <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      required
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showConfirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  {loading ? "Creating Account…" : "Create Patient Account"}
                </button>
                <p className="text-center text-xs text-slate-400">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setTab("login");
                      setError("");
                    }}
                    className="text-emerald-400 hover:underline font-semibold"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Guest option */}
        <div className="text-center space-y-2">
          <div className="flex items-center gap-3 text-slate-600">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>
          <Link
            href="/consultation"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            <HeartHandshake className="w-4 h-4" />
            Continue anonymously without an account
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Privacy note */}
        <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-slate-900/60 border border-white/5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Your password is encrypted with PBKDF2-SHA512 (100K iterations) and
            stored securely. Your patient code lets doctors identify you
            confidentially. Protected under the Indian Mental Healthcare Act
            (MHCA 2017).
          </span>
        </div>
      </div>
    </div>
  );
}
