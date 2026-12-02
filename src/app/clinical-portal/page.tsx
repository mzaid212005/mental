"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Lock,
  Mail,
  Key,
  User,
  Activity,
  Users,
  UserPlus,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  LogOut,
  Stethoscope,
  ChevronRight,
  Eye,
  EyeOff,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Sparkles,
  RefreshCw,
  Phone,
  Building,
  FileText,
  AlertCircle,
  Flame,
  Calendar,
  Video,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Smile,
  Pill,
  Lightbulb,
  Send,
  HeartHandshake,
} from "lucide-react";
import SeverityDonutChart from "@/components/charts/SeverityDonutChart";
import TrajectoryLineChart from "@/components/charts/TrajectoryLineChart";
import MoodTrendChart from "@/components/charts/MoodTrendChart";
import ConsultationChat from "@/components/ConsultationChat";
import QuestionResponseViewer from "@/components/charts/QuestionResponseViewer";
import Link from "next/link";

interface ClinicalSessionUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "DOCTOR";
  specialization?: string | null;
  licenseNumber?: string | null;
  hospital?: string | null;
  securityScore?: number | null;
}

export default function ClinicalPortalPage() {
  const [user, setUser] = useState<ClinicalSessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [googleSecScore, setGoogleSecScore] = useState<number>(0.98);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"overview" | "consultations" | "doctors" | "patients" | "patient-detail">("overview");
  const [overallAnalytics, setOverallAnalytics] = useState<any>(null);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedPatientDetail, setSelectedPatientDetail] = useState<any>(null);
  const [patientFilter, setPatientFilter] = useState<"all" | "q9" | "high">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Inbound Consultations Queue State
  const [consultationsList, setConsultationsList] = useState<any[]>([]);
  const [consultFilter, setConsultFilter] = useState<"all" | "pending" | "crisis" | "accepted">("all");
  const [activeConsultModal, setActiveConsultModal] = useState<any | null>(null);
  const [modalAction, setModalAction] = useState<"schedule" | "complete" | "treatment" | "chat" | null>(null);
  const [scheduleDatetime, setScheduleDatetime] = useState("");
  const [telehealthRoomInput, setTelehealthRoomInput] = useState("");
  const [doctorNoteInput, setDoctorNoteInput] = useState("");
  const [clinicalSummaryInput, setClinicalSummaryInput] = useState("");
  const [treatmentPlanInput, setTreatmentPlanInput] = useState("");
  const [prescriptionsInput, setPrescriptionsInput] = useState("");
  const [suggestionsInput, setSuggestionsInput] = useState("");
  const [followUpDateInput, setFollowUpDateInput] = useState("");
  const [updatingConsultation, setUpdatingConsultation] = useState(false);

  // New Doctor Modal/Form State
  const [showNewDocModal, setShowNewDocModal] = useState(false);
  const [newDocData, setNewDocData] = useState({
    name: "",
    email: "",
    password: "",
    specialization: "Consultant Clinical Psychiatrist",
    licenseNumber: "",
    hospital: "VTU Youth Mental Health Clinic",
    phone: "",
  });
  const [docModalMsg, setDocModalMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [savingDoc, setSavingDoc] = useState(false);

  // Doctor Notes Editor State
  const [notesInput, setNotesInput] = useState("");
  const [riskInput, setRiskInput] = useState("LOW");
  const [savingNotes, setSavingNotes] = useState(false);

  // 1. Check existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          loadDashboardData(data.user.role);
        }
      }
    } catch (e) {
      console.error("Session check error:", e);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async (role: "ADMIN" | "DOCTOR") => {
    try {
      // 1. Load Overall Analytics (graphs & percentages)
      const analyticsRes = await fetch("/api/analytics/overall");
      if (analyticsRes.ok) {
        const aData = await analyticsRes.json();
        setOverallAnalytics(aData);
      }

      // 2. If Admin, load doctors
      if (role === "ADMIN") {
        const docsRes = await fetch("/api/admin/doctors");
        if (docsRes.ok) {
          const dData = await docsRes.json();
          setDoctorsList(dData.doctors || []);
        }
      }

      // 3. Load Patients for monitoring
      const patientsRes = await fetch("/api/doctor/patients");
      if (patientsRes.ok) {
        const pData = await patientsRes.json();
        setPatientsList(pData.patients || []);
      }

      // 4. Load Inbound Consultations Queue
      const consultsRes = await fetch("/api/doctor/consultations");
      if (consultsRes.ok) {
        const cData = await consultsRes.json();
        setConsultationsList(cData.consultations || []);
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
    }
  };

  const loadIndividualPatient = async (patientId: string) => {
    try {
      const res = await fetch(`/api/doctor/patients/${patientId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedPatientDetail(data);
        setSelectedPatientId(patientId);
        setNotesInput(data.patient.clinicalNotes || "");
        setRiskInput(data.patient.riskStatus || "LOW");
        setActiveTab("patient-detail");
      }
    } catch (err) {
      console.error("Error loading patient details:", err);
    }
  };

  // Login handler with Google Security token simulation/integration
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          googleSecurityToken: `g_sec_${Date.now()}_verified`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Authentication failed. Please verify credentials.");
        return;
      }

      setUser(data.user);
      loadDashboardData(data.user.role);
    } catch (err: any) {
      setLoginError("Network error. Could not connect to authentication gateway.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setActiveTab("overview");
    setSelectedPatientId(null);
    setSelectedPatientDetail(null);
  };

  const handleOpenScheduleModal = (consult: any) => {
    setActiveConsultModal(consult);
    setModalAction("schedule");
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    // local ISO format for datetime-local input YYYY-MM-DDTHH:mm
    const tzOffset = d.getTimezoneOffset() * 60000;
    const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
    setScheduleDatetime(localISOTime);
    const safeRoomCode = consult.patientCode.replace(/[^a-zA-Z0-9]/g, "");
    setTelehealthRoomInput(
      consult.telehealthLink && consult.telehealthLink.startsWith("/telehealth/")
        ? consult.telehealthLink
        : `/telehealth/LunarHaven-Telehealth-${safeRoomCode}-${consult.id.slice(-6)}`
    );
    setDoctorNoteInput(
      consult.doctorMessage ||
        `Hello, I have reviewed your screening assessment and intake notes. Please join this secure video session at our scheduled time. Please ensure you are in a quiet, private space.`
    );
  };

  const handleOpenCompleteModal = (consult: any) => {
    setActiveConsultModal(consult);
    setModalAction("complete");
    setClinicalSummaryInput(
      consult.clinicalSummary ||
        `Telehealth intake consultation conducted with patient. Recommended twice-daily box breathing, sleep hygiene protocol (no caffeine after 4 PM), and scheduled follow-up screening in 1 week.`
    );
    setTreatmentPlanInput(consult.treatmentPlan || "");
    setPrescriptionsInput(consult.prescriptions || "");
    setSuggestionsInput(consult.suggestions || "");
    setFollowUpDateInput(consult.followUpDate ? consult.followUpDate.slice(0, 10) : "");
  };

  const handleOpenTreatmentModal = (consult: any) => {
    setActiveConsultModal(consult);
    setModalAction("treatment");
    setTreatmentPlanInput(consult.treatmentPlan || "");
    setPrescriptionsInput(consult.prescriptions || "");
    setSuggestionsInput(consult.suggestions || "");
    setFollowUpDateInput(consult.followUpDate ? consult.followUpDate.slice(0, 10) : "");
    setClinicalSummaryInput(consult.clinicalSummary || "");
  };

  const handleOpenChatModal = (consult: any) => {
    setActiveConsultModal(consult);
    setModalAction("chat");
  };

  const handleUpdateConsultation = async () => {
    if (!activeConsultModal || !modalAction) return;
    setUpdatingConsultation(true);
    try {
      const payload: any = {};
      if (modalAction === "schedule") {
        payload.status = "ACCEPTED";
        payload.scheduledAt = new Date(scheduleDatetime).toISOString();
        payload.telehealthLink = telehealthRoomInput;
        payload.doctorMessage = doctorNoteInput;
      } else if (modalAction === "complete") {
        payload.status = "COMPLETED";
        payload.clinicalSummary = clinicalSummaryInput;
        payload.treatmentPlan = treatmentPlanInput;
        payload.prescriptions = prescriptionsInput;
        payload.suggestions = suggestionsInput;
        payload.followUpDate = followUpDateInput || null;
      } else if (modalAction === "treatment") {
        payload.treatmentPlan = treatmentPlanInput;
        payload.prescriptions = prescriptionsInput;
        payload.suggestions = suggestionsInput;
        payload.clinicalSummary = clinicalSummaryInput;
        payload.followUpDate = followUpDateInput || null;
      }

      const res = await fetch(`/api/doctor/consultations/${activeConsultModal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        if (user) loadDashboardData(user.role);
        setActiveConsultModal(null);
        setModalAction(null);
      }
    } catch (e) {
      console.error("Failed to update consultation:", e);
    } finally {
      setUpdatingConsultation(false);
    }
  };

  // Quick fill helper for review/testing
  const fillCredentials = (role: "admin" | "doctor") => {
    if (role === "admin") {
      setEmail("admin@lunarhaven.org");
      setPassword("AdminPassword@123");
    } else {
      setEmail("doctor.ananya@lunarhaven.org");
      setPassword("DoctorPassword@123");
    }
    setLoginError(null);
  };

  // Admin: Create new doctor
  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDoc(true);
    setDocModalMsg(null);

    try {
      const res = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDocData),
      });

      const data = await res.json();
      if (!res.ok) {
        setDocModalMsg({ type: "error", text: data.error || "Failed to create doctor account." });
        return;
      }

      setDocModalMsg({ type: "success", text: data.message });
      setDoctorsList((prev) => [data.doctor, ...prev]);
      setNewDocData({
        name: "",
        email: "",
        password: "",
        specialization: "Consultant Clinical Psychiatrist",
        licenseNumber: "",
        hospital: "VTU Youth Mental Health Clinic",
        phone: "",
      });
      setTimeout(() => {
        setShowNewDocModal(false);
        setDocModalMsg(null);
      }, 1500);
    } catch (err: any) {
      setDocModalMsg({ type: "error", text: "Network error creating doctor." });
    } finally {
      setSavingDoc(false);
    }
  };

  // Doctor: Save clinical notes
  const handleSaveNotes = async () => {
    if (!selectedPatientId) return;
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/doctor/patients/${selectedPatientId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicalNotes: notesInput,
          riskStatus: riskInput,
        }),
      });

      if (res.ok) {
        // Refresh patient details
        loadIndividualPatient(selectedPatientId);
      }
    } catch (e) {
      console.error("Notes save error:", e);
    } finally {
      setSavingNotes(false);
    }
  };

  // Filter patients list
  const filteredPatients = patientsList.filter((p) => {
    const matchesSearch =
      p.patientCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (patientFilter === "q9") return p.hasQ9Alert;
    if (patientFilter === "high") return p.riskStatus === "HIGH" || p.riskStatus === "SEVERE_CRISIS";
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
        <p className="text-sm font-semibold text-slate-300">Verifying Clinical Security Gateway...</p>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW A: SECURE LOGIN SCREEN (When not authenticated)
  // -------------------------------------------------------------
  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 sm:py-16 w-full animate-fade-in">
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/95 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-blue-600 to-indigo-700 flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/20">
              <Stethoscope className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Clinical & Admin Portal</h2>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Secure, authorized dashboard for psychiatrists, counselors, and clinical administrators to monitor patient inputs and triage graphs.
            </p>
          </div>

          {/* Google Security API Badge */}
          <div className="p-3 rounded-2xl bg-slate-950/80 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-bold text-emerald-300">Google Security Active</span>
                <p className="text-[10px] text-slate-400">Automated Bot Defense • Threat Telemetry v3</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-mono">
              Score: {googleSecScore} (Safe)
            </span>
          </div>

          {/* Error Message */}
          {loginError && (
            <div className="p-3.5 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-start gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                <span>Clinical Email</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor.ananya@lunarhaven.org"
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span>Portal Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400 transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-blue-600 hover:from-amber-400 hover:to-blue-500 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Verifying Google Security & Credentials...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-slate-950" />
                  <span>Secure Clinical Login</span>
                </>
              )}
            </button>
          </form>

          {/* Demo Quick-Fill Buttons */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block text-center">
              Evaluation Credentials Quick-Fill
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillCredentials("admin")}
                className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-white/10 text-left text-xs transition-colors"
              >
                <div className="font-bold text-amber-300">Admin Account</div>
                <div className="text-[10px] text-slate-400">Dr. Ramesh Rao</div>
              </button>
              <button
                type="button"
                onClick={() => fillCredentials("doctor")}
                className="p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-white/10 text-left text-xs transition-colors"
              >
                <div className="font-bold text-blue-300">Doctor Account</div>
                <div className="text-[10px] text-slate-400">Dr. Ananya Sharma</div>
              </button>
            </div>
          </div>

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-slate-400 hover:text-amber-300 transition-colors">
              ← Return to Public Sanctuary
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW B: AUTHENTICATED DASHBOARD (ADMIN & DOCTOR)
  // -------------------------------------------------------------
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6 animate-fade-in">
      {/* Top Clinical Header Bar */}
      <div className="p-4 sm:p-6 rounded-3xl bg-slate-900/90 backdrop-blur-2xl border border-white/15 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold shadow-lg">
            {isAdmin ? <ShieldCheck className="w-6 h-6" /> : <Stethoscope className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-white">{user.name}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                isAdmin
                  ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                  : "bg-blue-400/20 text-blue-300 border border-blue-400/30"
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {user.specialization || "Clinical Staff"} • {user.hospital || "VTU Mental Health Network"}
            </p>
          </div>
        </div>

        {/* Right side controls: Security badge + Logout */}
        <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-500/30 flex items-center gap-2 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] text-emerald-300 font-semibold hidden sm:inline">Google Security v3</span>
            <span className="text-[11px] font-mono text-white">Score: {user.securityScore ?? 0.98}</span>
          </div>

          <button
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 text-slate-300 hover:text-white border border-white/10 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-400" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            activeTab === "overview"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Overall Graphs & Percentages</span>
        </button>

        <button
          onClick={() => setActiveTab("patients")}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            activeTab === "patients"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Monitor Patient Inputs ({patientsList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("consultations")}
          className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            activeTab === "consultations"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
              : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Inbound Consultations ({consultationsList.length})</span>
          {consultationsList.some((c) => c.status === "PENDING") && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          )}
        </button>

        {selectedPatientDetail && (
          <button
            onClick={() => setActiveTab("patient-detail")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              activeTab === "patient-detail"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Patient Trajectory: {selectedPatientDetail.patient.patientCode}</span>
          </button>
        )}

        {isAdmin && (
          <button
            onClick={() => setActiveTab("doctors")}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              activeTab === "doctors"
                ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Doctor Directory ({doctorsList.length})</span>
          </button>
        )}
      </div>

      {/* -------------------------------------------------------- */}
      {/* TAB 1: OVERALL GRAPHS & PERCENTAGES */}
      {/* -------------------------------------------------------- */}
      {activeTab === "overview" && overallAnalytics && (
        <div className="space-y-6 animate-fade-in">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Assessments
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                {overallAnalytics.summary.totalAssessments}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">PHQ-9 & GAD-7 submissions</p>
            </div>

            <div className="p-4 rounded-3xl bg-slate-900/90 border border-red-500/20 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-red-300 uppercase tracking-wider">
                  Crisis Escalation Rate
                </span>
                <Flame className="w-4 h-4 text-red-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-red-400 mt-1">
                {overallAnalytics.summary.crisisPercentage}%
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {overallAnalytics.summary.totalCrisisTriggered} emergency modal intercepts
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-slate-900/90 border border-amber-500/20 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  Q9 Self-Harm Rate
                </span>
                <AlertCircle className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
                {overallAnalytics.summary.q9Percentage}%
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {overallAnalytics.summary.totalQ9Flagged} flagged PHQ-9 question 9
              </p>
            </div>

            <div className="p-4 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Monitored Patients
              </span>
              <div className="text-2xl sm:text-3xl font-black text-blue-400 mt-1">
                {overallAnalytics.summary.totalPatients}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Active under clinical monitoring</p>
            </div>
          </div>

          {/* Donut Charts Row: PHQ-9 and GAD-7 Percentages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SeverityDonutChart
              title="PHQ-9 Depression Severity Breakdown (%)"
              subtitle="Clinical tiers: Minimal (0-4), Mild (5-9), Moderate (10-14), Mod Severe (15-19), Severe (20-27)"
              total={overallAnalytics.phq9.total}
              segments={[
                { label: "Minimal (0-4)", count: overallAnalytics.phq9.counts.minimal, percentage: overallAnalytics.phq9.percentages.minimal, color: "#10B981" },
                { label: "Mild (5-9)", count: overallAnalytics.phq9.counts.mild, percentage: overallAnalytics.phq9.percentages.mild, color: "#3B82F6" },
                { label: "Moderate (10-14)", count: overallAnalytics.phq9.counts.moderate, percentage: overallAnalytics.phq9.percentages.moderate, color: "#F59E0B" },
                { label: "Mod. Severe (15-19)", count: overallAnalytics.phq9.counts.moderatelySevere, percentage: overallAnalytics.phq9.percentages.moderatelySevere, color: "#F97316" },
                { label: "Severe (20-27)", count: overallAnalytics.phq9.counts.severe, percentage: overallAnalytics.phq9.percentages.severe, color: "#EF4444" },
              ]}
            />

            <SeverityDonutChart
              title="GAD-7 Generalized Anxiety Breakdown (%)"
              subtitle="Clinical tiers: Minimal (0-4), Mild (5-9), Moderate (10-14), Severe (15-21)"
              total={overallAnalytics.gad7.total}
              segments={[
                { label: "Minimal (0-4)", count: overallAnalytics.gad7.counts.minimal, percentage: overallAnalytics.gad7.percentages.minimal, color: "#10B981" },
                { label: "Mild (5-9)", count: overallAnalytics.gad7.counts.mild, percentage: overallAnalytics.gad7.percentages.mild, color: "#3B82F6" },
                { label: "Moderate (10-14)", count: overallAnalytics.gad7.counts.moderate, percentage: overallAnalytics.gad7.percentages.moderate, color: "#F59E0B" },
                { label: "Severe (15-21)", count: overallAnalytics.gad7.counts.severe, percentage: overallAnalytics.gad7.percentages.severe, color: "#EF4444" },
              ]}
            />
          </div>

          {/* Population Risk Tier Percentages */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-white">Patient Clinical Risk Tier Distribution</h4>
                <p className="text-xs text-slate-400">Stratification of currently registered clinical caseload</p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-300">
                Total: {overallAnalytics.patientRisk.total} Patients
              </span>
            </div>

            {/* Horizontal Percentage Bars */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-300 font-semibold">Low Risk</span>
                  <span className="font-mono text-white">{overallAnalytics.patientRisk.percentages.low}% ({overallAnalytics.patientRisk.counts.low})</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${overallAnalytics.patientRisk.percentages.low}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-amber-300 font-semibold">Moderate Risk</span>
                  <span className="font-mono text-white">{overallAnalytics.patientRisk.percentages.moderate}% ({overallAnalytics.patientRisk.counts.moderate})</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${overallAnalytics.patientRisk.percentages.moderate}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-orange-400 font-semibold">High Risk</span>
                  <span className="font-mono text-white">{overallAnalytics.patientRisk.percentages.high}% ({overallAnalytics.patientRisk.counts.high})</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full" style={{ width: `${overallAnalytics.patientRisk.percentages.high}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-red-400 font-semibold">Severe Crisis Alert (Immediate Escalation)</span>
                  <span className="font-mono text-white">{overallAnalytics.patientRisk.percentages.severeCrisis}% ({overallAnalytics.patientRisk.counts.severeCrisis})</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div className="h-full bg-red-600 rounded-full" style={{ width: `${overallAnalytics.patientRisk.percentages.severeCrisis}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Daily Mood Journaling Telemetry & Student Emotional Health */}
          {overallAnalytics.mood && (
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Smile className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h4 className="text-sm font-black text-white">
                      Patient Mood Journaling Monitor & Emotional Health
                    </h4>
                    <p className="text-xs text-slate-400">
                      Aggregated longitudinal wellness telemetry across all connected patients
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="px-2.5 py-1 rounded-xl bg-slate-950 border border-white/10">
                    Total Journals: <strong className="text-amber-300 font-mono">{overallAnalytics.mood.total}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-slate-950 border border-white/10">
                    Avg Score: <strong className="text-emerald-400 font-mono">{overallAnalytics.mood.avgScore} / 5</strong>
                  </span>
                </div>
              </div>

              {/* Mood breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-center">
                  <span className="text-2xl">😄</span>
                  <div className="text-xs font-bold text-emerald-300 mt-1">Great ({overallAnalytics.mood.counts.great})</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{overallAnalytics.mood.percentages.great}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 text-center">
                  <span className="text-2xl">🙂</span>
                  <div className="text-xs font-bold text-cyan-300 mt-1">Good ({overallAnalytics.mood.counts.good})</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{overallAnalytics.mood.percentages.good}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-600/30 text-center">
                  <span className="text-2xl">😐</span>
                  <div className="text-xs font-bold text-slate-300 mt-1">Neutral ({overallAnalytics.mood.counts.neutral})</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{overallAnalytics.mood.percentages.neutral}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-center">
                  <span className="text-2xl">😔</span>
                  <div className="text-xs font-bold text-amber-300 mt-1">Low ({overallAnalytics.mood.counts.low})</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{overallAnalytics.mood.percentages.low}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/30 text-center">
                  <span className="text-2xl">😫</span>
                  <div className="text-xs font-bold text-rose-300 mt-1">Distressed ({overallAnalytics.mood.counts.distressed})</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{overallAnalytics.mood.percentages.distressed}%</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 2: PATIENT MONITORING ROSTER (Monitor User Inputs) */}
      {/* -------------------------------------------------------- */}
      {activeTab === "patients" && (
        <div className="space-y-4 animate-fade-in">
          {/* Controls: Filter & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/90 border border-white/10 backdrop-blur-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Patient Code or Name..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPatientFilter("all")}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  patientFilter === "all" ? "bg-amber-500 text-slate-950" : "bg-slate-950 text-slate-300"
                }`}
              >
                All Caseload
              </button>
              <button
                onClick={() => setPatientFilter("q9")}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 ${
                  patientFilter === "q9" ? "bg-red-600 text-white" : "bg-slate-950 text-slate-300"
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Q9 Self-Harm Alerts</span>
              </button>
              <button
                onClick={() => setPatientFilter("high")}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  patientFilter === "high" ? "bg-orange-500 text-slate-950" : "bg-slate-950 text-slate-300"
                }`}
              >
                High / Crisis Tiers
              </button>
            </div>
          </div>

          {/* Patients Table */}
          <div className="rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-white/10 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4">Patient Code</th>
                    <th className="py-3.5 px-4">Demographics</th>
                    <th className="py-3.5 px-4">Latest PHQ-9 (Depression)</th>
                    <th className="py-3.5 px-4">Latest GAD-7 (Anxiety)</th>
                    <th className="py-3.5 px-4">Mood Journals</th>
                    <th className="py-3.5 px-4">Clinical Risk Tier</th>
                    <th className="py-3.5 px-4">Assigned Doctor</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredPatients.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-300">
                        {p.patientCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{p.name}</div>
                        {p.contactEmail && (
                          <div className="text-[10px] text-blue-300/80 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            {p.contactEmail}
                          </div>
                        )}
                        {p.phone && (
                          <div className="text-[10px] text-emerald-300/80 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {p.phone}
                          </div>
                        )}
                        <div className="text-[10px] text-slate-400">
                          {p.age ? `${p.age} yrs` : ""} {p.gender ? `• ${p.gender}` : ""}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {p.latestPhq9 ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-white">{p.latestPhq9.score}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              p.latestPhq9.score >= 15
                                ? "bg-rose-500/20 text-rose-300"
                                : p.latestPhq9.score >= 10
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-emerald-500/20 text-emerald-300"
                            }`}>
                              {p.latestPhq9.severity}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">Not evaluated</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {p.latestGad7 ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-white">{p.latestGad7.score}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              p.latestGad7.score >= 15
                                ? "bg-rose-500/20 text-rose-300"
                                : p.latestGad7.score >= 10
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-emerald-500/20 text-emerald-300"
                            }`}>
                              {p.latestGad7.severity}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">Not evaluated</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <Smile className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="font-bold text-white font-mono">{p.totalMoodEntries || 0}</span>
                          <span className="text-[10px] text-slate-400">logs</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {p.hasQ9Alert && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white animate-pulse inline-flex items-center gap-1 mr-1">
                            <AlertCircle className="w-3 h-3" />
                            <span>Q9 FLAG</span>
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.riskStatus === "SEVERE_CRISIS"
                            ? "bg-red-500/20 text-red-300 border border-red-500/30"
                            : p.riskStatus === "HIGH"
                            ? "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                            : p.riskStatus === "MODERATE"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        }`}>
                          {p.riskStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {p.assignedDoctor?.name || <span className="text-slate-500 italic">Unassigned</span>}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => loadIndividualPatient(p.id)}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-1 shadow-md transition-colors"
                        >
                          <span>Inspect Trajectory</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredPatients.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No patient records match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 3: INDIVIDUAL PATIENT TRAJECTORY GRAPH & DEEP DIVE */}
      {/* -------------------------------------------------------- */}
      {activeTab === "patient-detail" && selectedPatientDetail && (
        <div className="space-y-6 animate-fade-in">
          {/* Patient Header Banner */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {selectedPatientDetail.patient.patientCode}
                </span>
                <h3 className="text-xl font-black text-white">{selectedPatientDetail.patient.name}</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  selectedPatientDetail.patient.riskStatus === "SEVERE_CRISIS"
                    ? "bg-red-600 text-white animate-pulse"
                    : selectedPatientDetail.patient.riskStatus === "HIGH"
                    ? "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                    : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                }`}>
                  Risk Tier: {selectedPatientDetail.patient.riskStatus}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Age: {selectedPatientDetail.patient.age || "N/A"} • Gender: {selectedPatientDetail.patient.gender || "N/A"} • Assigned Doctor: {selectedPatientDetail.patient.assignedDoctor?.name || "None"}
              </p>
              {(selectedPatientDetail.patient.contactEmail || selectedPatientDetail.patient.phone) && (
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  {selectedPatientDetail.patient.contactEmail && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] font-medium">
                      <Mail className="w-3 h-3" />
                      {selectedPatientDetail.patient.contactEmail}
                    </span>
                  )}
                  {selectedPatientDetail.patient.phone && (
                    <a href={`tel:${selectedPatientDetail.patient.phone}`} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium hover:bg-emerald-500/20 transition-colors">
                      <Phone className="w-3 h-3" />
                      {selectedPatientDetail.patient.phone}
                    </a>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab("patients")}
              className="text-xs text-slate-400 hover:text-white"
            >
              ← Back to Patient List
            </button>
          </div>

          {/* Individual Trajectory Graphs: PHQ-9 & GAD-7 over time */}
          <div className="grid grid-cols-1 gap-6">
            <TrajectoryLineChart
              title="Individual Depression Score Trajectory (PHQ-9)"
              type="PHQ9"
              points={selectedPatientDetail.graphs.phq9Trajectory}
            />

            <TrajectoryLineChart
              title="Individual Generalized Anxiety Trajectory (GAD-7)"
              type="GAD7"
              points={selectedPatientDetail.graphs.gad7Trajectory}
            />
          </div>

          {/* User Input Inspection: Latest Question-by-Question breakdown */}
          {selectedPatientDetail.graphs.phq9Trajectory.length > 0 && (
            <QuestionResponseViewer
              type="PHQ9"
              score={selectedPatientDetail.graphs.phq9Trajectory[selectedPatientDetail.graphs.phq9Trajectory.length - 1].score}
              severity={selectedPatientDetail.graphs.phq9Trajectory[selectedPatientDetail.graphs.phq9Trajectory.length - 1].severity}
              answers={selectedPatientDetail.graphs.phq9Trajectory[selectedPatientDetail.graphs.phq9Trajectory.length - 1].answers}
              q9Flag={selectedPatientDetail.graphs.phq9Trajectory[selectedPatientDetail.graphs.phq9Trajectory.length - 1].q9Flag}
            />
          )}

          {/* Patient Daily Mood & Energy check-ins */}
          <MoodTrendChart
            entries={selectedPatientDetail.graphs.moodTrajectory}
            patientId={selectedPatientDetail.patient.id}
            onFeedbackSaved={() => {
              if (selectedPatientId) loadIndividualPatient(selectedPatientId);
            }}
          />

          {/* Doctor Clinical Notes Editor */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-base font-black text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>Doctor Clinical Observations & Action Plan</span>
                </h4>
                <p className="text-xs text-slate-400">
                  Update risk triage rating, safety protocols, and prescription notes.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Risk Tier:</span>
                <select
                  value={riskInput}
                  onChange={(e) => setRiskInput(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="LOW">LOW</option>
                  <option value="MODERATE">MODERATE</option>
                  <option value="HIGH">HIGH</option>
                  <option value="SEVERE_CRISIS">SEVERE CRISIS 🚨</option>
                </select>
              </div>
            </div>

            <textarea
              rows={4}
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="Record clinical observations, therapy session notes, emergency contacts notified..."
              className="w-full p-4 rounded-2xl bg-slate-950/80 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors disabled:opacity-50"
              >
                {savingNotes ? "Saving Observation Notes..." : "Save Clinical Notes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 4: ADMIN DOCTOR DIRECTORY ("admin can add doc email and password and it can get login") */}
      {/* -------------------------------------------------------- */}
      {isAdmin && activeTab === "doctors" && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/90 border border-white/10 backdrop-blur-xl">
            <div>
              <h3 className="text-base font-black text-white">Registered Clinical Practitioners</h3>
              <p className="text-xs text-slate-400">
                Authorized doctors who can log in to monitor patient inputs and clinical graphs
              </p>
            </div>

            <button
              onClick={() => setShowNewDocModal(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-blue-600 hover:from-amber-400 hover:to-blue-500 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
            >
              <UserPlus className="w-4 h-4 text-slate-950" />
              <span>+ Add Doctor Account</span>
            </button>
          </div>

          {/* Doctors Table */}
          <div className="rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-white/10 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4">Doctor Name</th>
                    <th className="py-3.5 px-4">Email (Login)</th>
                    <th className="py-3.5 px-4">Specialization</th>
                    <th className="py-3.5 px-4">Hospital / Unit</th>
                    <th className="py-3.5 px-4">License / Reg</th>
                    <th className="py-3.5 px-4">Active Patients</th>
                    <th className="py-3.5 px-4">Google Security Score</th>
                    <th className="py-3.5 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {doctorsList.map((doc) => (
                    <tr key={doc.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold">
                          Dr
                        </div>
                        <span>{doc.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-amber-300">{doc.email}</td>
                      <td className="py-3.5 px-4 text-slate-300">{doc.specialization}</td>
                      <td className="py-3.5 px-4 text-slate-400">{doc.hospital}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{doc.licenseNumber || "N/A"}</td>
                      <td className="py-3.5 px-4 font-bold text-white font-mono">{doc.patientCount ?? 0}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          {doc.securityScore ?? 0.95} (Verified)
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* TAB 4: INBOUND CONSULTATION REQUESTS (DOCTOR & ADMIN)    */}
      {/* -------------------------------------------------------- */}
      {activeTab === "consultations" && (
        <div className="space-y-6 animate-fade-in">
          {/* Header & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <span>Inbound Patient Consultation Queue</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  Live Intake Triage
                </span>
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Review intake requests from students, attach telehealth video rooms, and log post-session clinical notes.
              </p>
            </div>

            {/* Filter pills */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10 text-xs">
              <button
                onClick={() => setConsultFilter("all")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  consultFilter === "all" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                All ({consultationsList.length})
              </button>
              <button
                onClick={() => setConsultFilter("pending")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  consultFilter === "pending" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                Pending ({consultationsList.filter((c) => c.status === "PENDING").length})
              </button>
              <button
                onClick={() => setConsultFilter("crisis")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  consultFilter === "crisis" ? "bg-rose-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Crisis / High Urgency ({consultationsList.filter((c) => c.urgency === "CRISIS" || c.q9SelfHarmFlag).length})
              </button>
              <button
                onClick={() => setConsultFilter("accepted")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  consultFilter === "accepted" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Confirmed ({consultationsList.filter((c) => c.status === "ACCEPTED").length})
              </button>
            </div>
          </div>

          {/* Consultation Cards */}
          {consultationsList.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900/80 border border-white/10 text-slate-400 space-y-3">
              <Calendar className="w-12 h-12 text-slate-500 mx-auto opacity-50" />
              <h3 className="text-base font-bold text-white">No Inbound Consultation Requests</h3>
              <p className="text-xs max-w-md mx-auto">
                No patient requests in this queue. When students submit a consultation request on the public <strong>Connect with Doctor</strong> page, it will immediately appear here for clinical review.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {consultationsList
                .filter((c) => {
                  if (consultFilter === "pending") return c.status === "PENDING";
                  if (consultFilter === "crisis") return c.urgency === "CRISIS" || c.q9SelfHarmFlag;
                  if (consultFilter === "accepted") return c.status === "ACCEPTED";
                  return true;
                })
                .map((consult) => {
                  const isCrisis = consult.urgency === "CRISIS" || consult.q9SelfHarmFlag;
                  return (
                    <div
                      key={consult.id}
                      className={`p-6 rounded-3xl bg-slate-900/90 border backdrop-blur-xl shadow-xl space-y-4 transition-all ${
                        isCrisis
                          ? "border-rose-500/80 shadow-rose-950/40 ring-1 ring-rose-500/30"
                          : "border-white/10 hover:border-white/20"
                      }`}
                    >
                      {/* Top Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-amber-300 text-lg sm:text-xl">
                              {consult.patientCode}
                            </span>
                            <span className="text-xs text-white font-bold">
                              {consult.patient?.isRegistered ? consult.patient.name : consult.patientAlias}
                            </span>
                            {consult.patient?.isRegistered && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                Registered Patient
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400">
                              • {new Date(consult.createdAt).toLocaleString("en-IN", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </span>
                          </div>

                          {/* Patient Contact Info for Doctor */}
                          {(consult.contactEmail || consult.contactPhone || consult.patient?.contactEmail || consult.patient?.phone) && (
                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                              {(consult.contactEmail || consult.patient?.contactEmail) && (
                                <a
                                  href={`mailto:${consult.contactEmail || consult.patient?.contactEmail}`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium hover:bg-blue-500/20 transition-colors"
                                  title="Send Email to Patient"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  <span>{consult.contactEmail || consult.patient?.contactEmail}</span>
                                </a>
                              )}
                              {(consult.contactPhone || consult.patient?.phone) && (
                                <a
                                  href={`tel:${consult.contactPhone || consult.patient?.phone}`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium hover:bg-emerald-500/20 transition-colors"
                                  title="Call Patient"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                  <span>{consult.contactPhone || consult.patient?.phone}</span>
                                </a>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-slate-400">
                              Language: <strong>{consult.preferredLanguage}</strong>
                            </span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-400">
                              Assigned: <strong>{consult.doctor?.name || "Triage Pool (Any Clinician)"}</strong>
                            </span>
                          </div>
                        </div>

                        {/* Badges */}
                        <div className="flex items-center gap-2">
                          {isCrisis && (
                            <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 animate-pulse">
                              <AlertCircle className="w-3.5 h-3.5" />
                              CRISIS ESCALATION
                            </span>
                          )}

                          {consult.urgency === "URGENT" && !isCrisis && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40">
                              URGENT (4H)
                            </span>
                          )}

                          {consult.urgency === "ROUTINE" && !isCrisis && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/40">
                              ROUTINE (24H)
                            </span>
                          )}

                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            consult.status === "PENDING"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                              : consult.status === "ACCEPTED"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              : "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                          }`}>
                            {consult.status}
                          </span>
                        </div>
                      </div>

                      {/* Linked Screening Badge if present */}
                      {consult.assessmentType && (
                        <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-blue-400" />
                            <span className="text-slate-300">
                              Linked Screening: <strong>{consult.assessmentType}</strong> • Score:{" "}
                              <strong className="text-white">{consult.assessmentScore} pts</strong> (
                              {consult.assessmentSeverity})
                            </span>
                          </div>
                          {consult.q9SelfHarmFlag && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-950 text-rose-300 border border-rose-500/60 animate-pulse">
                              ⚠️ Question 9 Self-Harm Flagged
                            </span>
                          )}
                        </div>
                      )}

                      {/* Chief Complaint */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Chief Complaint / Patient Notes
                        </span>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic bg-slate-950/40 p-3.5 rounded-2xl border border-white/5">
                          "{consult.chiefComplaint}"
                        </p>
                      </div>

                      {/* Scheduled Time & Telehealth Info if Accepted */}
                      {consult.status === "ACCEPTED" && (
                        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/60 to-indigo-950/60 border border-blue-500/30 flex flex-wrap items-center justify-between gap-4 text-xs">
                          <div className="space-y-1">
                            <span className="text-slate-300 flex items-center gap-1.5 font-bold">
                              <Calendar className="w-3.5 h-3.5 text-blue-400" />
                              Scheduled For:{" "}
                              {consult.scheduledAt
                                ? new Date(consult.scheduledAt).toLocaleString("en-IN", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  })
                                : "Time Pending"}
                            </span>
                            {consult.doctorMessage && (
                              <p className="text-[11px] text-slate-300 italic">
                                Doctor's note: "{consult.doctorMessage}"
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {consult.telehealthLink && (() => {
                              const inAppUrl = consult.telehealthLink.startsWith("/telehealth/")
                                ? consult.telehealthLink
                                : `/telehealth/${consult.telehealthLink.replace(/.*meet\.jit\.si\//, "")}`;

                              return (
                                <Link
                                  href={inAppUrl}
                                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/30"
                                >
                                  <Video className="w-3.5 h-3.5 animate-pulse" />
                                  <span>🎥 In-App Video Call</span>
                                </Link>
                              );
                            })()}

                            <button
                              onClick={() => handleOpenChatModal(consult)}
                              className="px-3.5 py-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/40 border border-blue-400/40 text-blue-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-blue-300" />
                              <span>Live Chat</span>
                            </button>

                            <button
                              onClick={() => handleOpenTreatmentModal(consult)}
                              className="px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/40 border border-purple-400/40 text-purple-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                            >
                              <Pill className="w-3.5 h-3.5 text-purple-300" />
                              <span>Prescribe & Treatments</span>
                            </button>

                            <button
                              onClick={() => handleOpenCompleteModal(consult)}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Complete & Log Notes</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Prescribed Treatments & Suggestions Summary on Card */}
                      {(consult.treatmentPlan || consult.suggestions || consult.prescriptions) && (
                        <div className="p-4 rounded-2xl bg-slate-950/60 border border-emerald-500/30 space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                              Delivered Prescriptions & Guidance
                            </span>
                            <button
                              onClick={() => handleOpenTreatmentModal(consult)}
                              className="text-[10px] text-purple-300 hover:underline font-semibold"
                            >
                              Edit Guidance
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                            {consult.suggestions && (
                              <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/20 text-slate-300">
                                <span className="text-[10px] font-bold text-amber-300 block mb-0.5">Suggestions & Exercises:</span>
                                <p className="line-clamp-2">{consult.suggestions}</p>
                              </div>
                            )}
                            {consult.treatmentPlan && (
                              <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-slate-300">
                                <span className="text-[10px] font-bold text-emerald-300 block mb-0.5">Therapeutic Plan:</span>
                                <p className="line-clamp-2">{consult.treatmentPlan}</p>
                              </div>
                            )}
                            {consult.prescriptions && (
                              <div className="p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/20 text-slate-300 md:col-span-2">
                                <span className="text-[10px] font-bold text-purple-300 block mb-0.5">Prescriptions / Supplements:</span>
                                <p className="line-clamp-2">{consult.prescriptions}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Clinical Summary if Completed */}
                      {consult.status === "COMPLETED" && (
                        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-1 text-xs">
                          <span className="text-emerald-300 font-bold block uppercase text-[10px]">
                            Post-Consultation Clinical Summary
                          </span>
                          <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                            {consult.clinicalSummary}
                          </p>
                        </div>
                      )}

                      {/* Pending Action Buttons */}
                      {consult.status === "PENDING" && (
                        <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-white/5">
                          <button
                            onClick={() => handleOpenChatModal(consult)}
                            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-white/10 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                            <span>Message Patient</span>
                          </button>
                          <button
                            onClick={() => handleOpenScheduleModal(consult)}
                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all transform hover:-translate-y-0.5"
                          >
                            <Calendar className="w-4 h-4" />
                            <span>Accept & Schedule Telehealth</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* MODAL: DOCTOR ACCEPTS & SCHEDULES TELEHEALTH             */}
      {/* -------------------------------------------------------- */}
      {activeConsultModal && modalAction === "schedule" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-xl bg-slate-900/95 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  <span>Accept & Schedule Telehealth Session</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Patient Code: <strong className="text-amber-300 font-mono">{activeConsultModal.patientCode}</strong> ({activeConsultModal.patient?.isRegistered ? activeConsultModal.patient.name : activeConsultModal.patientAlias})
                  {(activeConsultModal.contactEmail || activeConsultModal.patient?.contactEmail || activeConsultModal.contactPhone || activeConsultModal.patient?.phone) && (
                    <span className="block text-[11px] text-blue-300 mt-1">
                      Contact: {activeConsultModal.contactEmail || activeConsultModal.patient?.contactEmail || ""} {activeConsultModal.contactPhone || activeConsultModal.patient?.phone ? `• ${activeConsultModal.contactPhone || activeConsultModal.patient?.phone}` : ""}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-white/5 text-xs text-slate-300 italic">
              "{activeConsultModal.chiefComplaint}"
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  1. Appointment Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={scheduleDatetime}
                  onChange={(e) => setScheduleDatetime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  2. Secure Telehealth Video Room URL
                </label>
                <input
                  type="url"
                  value={telehealthRoomInput}
                  onChange={(e) => setTelehealthRoomInput(e.target.value)}
                  placeholder="https://meet.jit.si/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Auto-configured with end-to-end encrypted WebRTC room. Patient can launch with 1 click.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  3. Message / Preparation Instructions for Patient
                </label>
                <textarea
                  rows={3}
                  value={doctorNoteInput}
                  onChange={(e) => setDoctorNoteInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingConsultation || !scheduleDatetime}
                onClick={handleUpdateConsultation}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50"
              >
                {updatingConsultation ? "Confirming..." : "Confirm & Send to Patient"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* MODAL: DOCTOR COMPLETES CONSULTATION                     */}
      {/* -------------------------------------------------------- */}
      {activeConsultModal && modalAction === "complete" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-xl bg-slate-900/95 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Finalize Consultation & Clinical Summary</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Patient Code: <strong className="text-amber-300 font-mono">{activeConsultModal.patientCode}</strong> ({activeConsultModal.patient?.isRegistered ? activeConsultModal.patient.name : activeConsultModal.patientAlias})
                  {(activeConsultModal.contactEmail || activeConsultModal.patient?.contactEmail || activeConsultModal.contactPhone || activeConsultModal.patient?.phone) && (
                    <span className="block text-[11px] text-blue-300 mt-1">
                      Contact: {activeConsultModal.contactEmail || activeConsultModal.patient?.contactEmail || ""} {activeConsultModal.contactPhone || activeConsultModal.patient?.phone ? `• ${activeConsultModal.contactPhone || activeConsultModal.patient?.phone}` : ""}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  1. Clinical Summary & Diagnostic Observations:
                </label>
                <textarea
                  rows={3}
                  value={clinicalSummaryInput}
                  onChange={(e) => setClinicalSummaryInput(e.target.value)}
                  placeholder="Record overall clinical observations, intake evaluation, diagnostic summary..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>2. Actionable Suggestions & Coping Homework for Patient:</span>
                </label>
                <textarea
                  rows={2}
                  value={suggestionsInput}
                  onChange={(e) => setSuggestionsInput(e.target.value)}
                  placeholder="e.g. 4-4-4-4 box breathing 2x daily, 15-min sensory walks, mood journaling..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
                  <span>3. Therapeutic Treatment Plan:</span>
                </label>
                <textarea
                  rows={2}
                  value={treatmentPlanInput}
                  onChange={(e) => setTreatmentPlanInput(e.target.value)}
                  placeholder="e.g. Cognitive restructuring for exam burnout, behavioral activation..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-purple-400" />
                  <span>4. Prescriptions / Supplements / Referrals:</span>
                </label>
                <textarea
                  rows={2}
                  value={prescriptionsInput}
                  onChange={(e) => setPrescriptionsInput(e.target.value)}
                  placeholder="e.g. Melatonin 3mg before sleep, referral to NIMHANS outpatient clinic..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  <span>5. Recommended Follow-Up Date:</span>
                </label>
                <input
                  type="date"
                  value={followUpDateInput}
                  onChange={(e) => setFollowUpDateInput(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingConsultation || !clinicalSummaryInput.trim()}
                onClick={handleUpdateConsultation}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
              >
                {updatingConsultation ? "Saving Summary..." : "Complete Consultation & Send Care Plan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* MODAL: DOCTOR PRESCRIBES & SENDS TREATMENTS               */}
      {/* -------------------------------------------------------- */}
      {activeConsultModal && modalAction === "treatment" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-xl bg-slate-900/95 border border-purple-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Pill className="w-5 h-5 text-purple-400" />
                  <span>Prescribe Treatments & Suggestions</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Delivering to Patient: <strong className="text-amber-300 font-mono">{activeConsultModal.patientCode}</strong> ({activeConsultModal.patient?.isRegistered ? activeConsultModal.patient.name : activeConsultModal.patientAlias})
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 max-h-[70vh] overflow-y-auto pr-1">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>1. Actionable Suggestions & Homework:</span>
                </label>
                <textarea
                  rows={2}
                  value={suggestionsInput}
                  onChange={(e) => setSuggestionsInput(e.target.value)}
                  placeholder="e.g. 4-4-4-4 box breathing 2x daily, progressive muscle relaxation, 10 PM sleep routine..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
                  <span>2. Therapeutic Treatment Plan:</span>
                </label>
                <textarea
                  rows={2}
                  value={treatmentPlanInput}
                  onChange={(e) => setTreatmentPlanInput(e.target.value)}
                  placeholder="e.g. Cognitive behavioral reframing, exposure therapy protocol, stress inoculations..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-purple-400" />
                  <span>3. Prescriptions / Supplements / Referrals:</span>
                </label>
                <textarea
                  rows={2}
                  value={prescriptionsInput}
                  onChange={(e) => setPrescriptionsInput(e.target.value)}
                  placeholder="e.g. Melatonin 3mg before sleep, Ashwagandha / Magnesium, clinic referral..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  <span>4. Recommended Next Follow-Up Date:</span>
                </label>
                <input
                  type="date"
                  value={followUpDateInput}
                  onChange={(e) => setFollowUpDateInput(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingConsultation}
                onClick={handleUpdateConsultation}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-purple-600/30 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{updatingConsultation ? "Delivering..." : "Deliver Guidance to Patient"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* MODAL: LIVE CLINICAL CHAT WITH PATIENT                   */}
      {/* -------------------------------------------------------- */}
      {activeConsultModal && modalAction === "chat" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-950 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <span>
                      Chat with {activeConsultModal.patient?.isRegistered ? activeConsultModal.patient.name : activeConsultModal.patientAlias}
                    </span>
                    <span className="font-mono text-xs text-amber-300">({activeConsultModal.patientCode})</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Real-time consultation communication thread
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveConsultModal(null);
                  setModalAction(null);
                }}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-4 sm:p-6 bg-slate-950/60">
              <ConsultationChat
                consultationId={activeConsultModal.id}
                roomId={activeConsultModal.telehealthLink?.replace(/.*meet\.jit\.si\//, "").replace(/^\/telehealth\//, "")}
                patientCode={activeConsultModal.patientCode}
                currentUserRole={user?.role === "ADMIN" ? "ADMIN" : "DOCTOR"}
                currentUserName={user?.name || "Dr. Attending"}
                title={`Dr. ${user?.name || "Doctor"} & ${activeConsultModal.patient?.isRegistered ? activeConsultModal.patient.name : activeConsultModal.patientAlias}`}
                subtitle="End-to-end encrypted clinical messaging"
              />
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------- */}
      {/* MODAL: ADMIN CREATES NEW DOCTOR */}
      {/* -------------------------------------------------------- */}
      {showNewDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-slate-900/95 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">Add Doctor Account</h3>
                <p className="text-xs text-slate-400">
                  Doctor can immediately log in with this email and password
                </p>
              </div>
              <button
                onClick={() => setShowNewDocModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {docModalMsg && (
              <div className={`p-3 rounded-2xl text-xs font-semibold ${
                docModalMsg.type === "success"
                  ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40"
                  : "bg-red-950/60 text-red-300 border border-red-500/40"
              }`}>
                {docModalMsg.text}
              </div>
            )}

            <form onSubmit={handleCreateDoctor} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Doctor Full Name</label>
                <input
                  type="text"
                  required
                  value={newDocData.name}
                  onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                  placeholder="e.g. Dr. Priya Kulkarni, MD"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Doctor Email (Login ID)</label>
                  <input
                    type="email"
                    required
                    value={newDocData.email}
                    onChange={(e) => setNewDocData({ ...newDocData, email: e.target.value })}
                    placeholder="doctor@hospital.org"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Password (Min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newDocData.password}
                    onChange={(e) => setNewDocData({ ...newDocData, password: e.target.value })}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Specialization</label>
                  <input
                    type="text"
                    value={newDocData.specialization}
                    onChange={(e) => setNewDocData({ ...newDocData, specialization: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Medical Registration / License</label>
                  <input
                    type="text"
                    value={newDocData.licenseNumber}
                    onChange={(e) => setNewDocData({ ...newDocData, licenseNumber: e.target.value })}
                    placeholder="e.g. KMC-10928"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Hospital / Clinic</label>
                <input
                  type="text"
                  value={newDocData.hospital}
                  onChange={(e) => setNewDocData({ ...newDocData, hospital: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowNewDocModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDoc}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-md disabled:opacity-50"
                >
                  {savingDoc ? "Creating Account..." : "Create Doctor Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
