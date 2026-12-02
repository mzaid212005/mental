"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  ShieldCheck,
  Send,
  Sparkles,
  HeartHandshake,
  FileText,
  Pill,
  Lightbulb,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Lock,
  User,
  Clock,
  ArrowLeft,
  Copy,
  Check,
  Maximize2,
  RefreshCw,
  Activity,
  Smile,
  MessageSquare,
} from "lucide-react";
import ConsultationChat from "@/components/ConsultationChat";

interface ConsultationInfo {
  id: string;
  patientCode: string;
  patientAlias: string;
  isRegistered?: boolean;
  patientEmail?: string;
  patientPhone?: string;
  urgency: string;
  chiefComplaint: string;
  assessmentType?: string | null;
  assessmentScore?: number | null;
  assessmentSeverity?: string | null;
  q9SelfHarmFlag?: boolean;
  status: string;
  scheduledAt?: string | null;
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
    email?: string;
  };
}

export default function TelehealthRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = String(params.roomId || "SanctuaryRoom");

  const [consultation, setConsultation] = useState<ConsultationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDoctor, setIsDoctor] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Doctor Clinical Suggestions & Treatment Form State
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [prescriptions, setPrescriptions] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [clinicalSummary, setClinicalSummary] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");
  const [saveError, setSaveError] = useState("");

  // Patient view copy state
  const [copiedPlan, setCopiedPlan] = useState(false);
  const [activeTab, setActiveTab] = useState<"video" | "carePlan" | "chat">("video");
  const [rightPanelTab, setRightPanelTab] = useState<"treatments" | "chat">("chat");

  // Fetch consultation & check session
  useEffect(() => {
    checkCurrentUser();
    fetchConsultationData();
    const interval = setInterval(fetchConsultationData, 8000); // Poll for live treatment updates
    return () => clearInterval(interval);
  }, [roomId]);

  const checkCurrentUser = async () => {
    try {
      // Check staff session
      const staffRes = await fetch("/api/auth/me");
      if (staffRes.ok) {
        const staffData = await staffRes.json();
        if (staffData.authenticated && staffData.user) {
          setIsDoctor(staffData.user.role === "DOCTOR" || staffData.user.role === "ADMIN");
          setCurrentUser({ role: staffData.user.role, name: staffData.user.name });
          return;
        }
      }

      // Check patient session
      const patientRes = await fetch("/api/patient/me");
      if (patientRes.ok) {
        const patientData = await patientRes.json();
        if (patientData.patient) {
          setCurrentUser({ role: "PATIENT", name: patientData.patient.name, code: patientData.patient.patientCode });
        }
      }
    } catch (e) {
      console.error("Session check error:", e);
    }
  };

  const fetchConsultationData = async () => {
    try {
      const res = await fetch(`/api/telehealth/${encodeURIComponent(roomId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.consultation) {
          setConsultation(data.consultation);
          // Pre-populate fields for doctor if not edited yet
          if (data.consultation.treatmentPlan && !treatmentPlan) {
            setTreatmentPlan(data.consultation.treatmentPlan);
          }
          if (data.consultation.prescriptions && !prescriptions) {
            setPrescriptions(data.consultation.prescriptions);
          }
          if (data.consultation.suggestions && !suggestions) {
            setSuggestions(data.consultation.suggestions);
          }
          if (data.consultation.clinicalSummary && !clinicalSummary) {
            setClinicalSummary(data.consultation.clinicalSummary);
          }
          if (data.consultation.followUpDate && !followUpDate) {
            setFollowUpDate(data.consultation.followUpDate.slice(0, 10));
          }
        }
      }
    } catch (err) {
      console.error("Error fetching room details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendTreatments = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNotes(true);
    setSaveError("");
    setSaveSuccessMsg("");

    try {
      const res = await fetch(`/api/telehealth/${encodeURIComponent(roomId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          treatmentPlan,
          prescriptions,
          suggestions,
          clinicalSummary,
          followUpDate: followUpDate || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send treatment plan.");
      }

      setSaveSuccessMsg("Treatment plan, suggestions & prescriptions delivered to patient!");
      setConsultation((prev) =>
        prev
          ? {
              ...prev,
              treatmentPlan,
              prescriptions,
              suggestions,
              clinicalSummary,
              followUpDate,
            }
          : prev
      );
      setTimeout(() => setSaveSuccessMsg(""), 5000);
    } catch (err: any) {
      setSaveError(err.message || "Failed to save treatment plan.");
    } finally {
      setSavingNotes(false);
    }
  };

  const copyCarePlanText = () => {
    if (!consultation) return;
    const text = `--- LUNAR HAVEN CLINICAL CARE PLAN ---
Patient: ${consultation.patientAlias} (${consultation.patientCode})
Attending Doctor: ${consultation.doctor?.name || "Clinical Counselor"}
Date: ${new Date().toLocaleDateString()}

[1] CLINICAL SUGGESTIONS & COPING EXERCISES:
${consultation.suggestions || "Follow daily somatic grounding and mindful breathing."}

[2] TREATMENT & THERAPY PLAN:
${consultation.treatmentPlan || "Cognitive de-escalation and structured emotional reflection."}

[3] PRESCRIPTIONS & MEDICAL RECOMMENDATIONS:
${consultation.prescriptions || "None prescribed."}

[4] CLINICAL SUMMARY:
${consultation.clinicalSummary || "Consultation conducted safely."}

Next Follow-up: ${consultation.followUpDate ? new Date(consultation.followUpDate).toLocaleDateString() : "As needed"}`;

    navigator.clipboard.writeText(text);
    setCopiedPlan(true);
    setTimeout(() => setCopiedPlan(false), 2000);
  };

  // Safe sanitized room name for Jitsi
  const jitsiRoomName = roomId.replace(/[^a-zA-Z0-9_-]/g, "");
  const jitsiUrl = `https://meet.jit.si/${jitsiRoomName}#config.prejoinPageEnabled=false&config.disableDeepLinking=true&config.startWithAudioMuted=false&config.startWithVideoMuted=false&interfaceConfig.SHOW_JITSI_WATERMARK=false`;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-12 animate-fade-in">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 w-full bg-slate-950/90 backdrop-blur-2xl border-b border-white/10 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Room & Security Info */}
          <div className="flex items-center gap-3">
            <Link
              href={isDoctor ? "/clinical-portal" : "/consultation"}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors border border-white/10 flex items-center gap-1.5 text-xs font-semibold"
              title="Return safely"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Exit Room</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-black text-white">
                    In-App Telehealth Room
                  </h1>
                  <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold font-mono">
                    <Lock className="w-3 h-3 text-blue-400" />
                    P2P Encrypted WebRTC
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate max-w-[220px] sm:max-w-md">
                  Room: {roomId}
                </p>
              </div>
            </div>
          </div>

          {/* Connected Participants Pill */}
          <div className="flex items-center gap-2.5">
            {consultation && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs">
                <span className="text-slate-400">Patient:</span>
                <strong className="text-amber-300 font-mono">{consultation.patientCode}</strong>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">Doctor:</span>
                <strong className="text-blue-300">{consultation.doctor?.name || "Attending Doctor"}</strong>
              </div>
            )}

            {/* Quick Exit / End Call */}
            <button
              onClick={() => {
                if (window.confirm("Are you sure you want to exit the video call room?")) {
                  router.push(isDoctor ? "/clinical-portal" : "/consultation");
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-red-950/40 transition-colors"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>Leave Call</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-4 sm:pt-6 flex-1 flex flex-col gap-6">
        {/* Mobile Tab Switcher */}
        <div className="flex lg:hidden bg-slate-900 p-1 rounded-2xl border border-white/10 gap-1">
          <button
            onClick={() => setActiveTab("video")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "video" ? "bg-blue-600 text-white" : "text-slate-400"
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Video</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("chat");
              setRightPanelTab("chat");
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "chat" ? "bg-indigo-600 text-white" : "text-slate-400"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Live Chat</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("carePlan");
              setRightPanelTab("treatments");
            }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "carePlan" ? "bg-emerald-600 text-white" : "text-slate-400"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Care Plan</span>
          </button>
        </div>

        {/* 2-Column Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
          {/* ========================================================= */}
          {/* LEFT: IN-APP WEBRTC VIDEO CONTAINER (7 or 8 Cols)         */}
          {/* ========================================================= */}
          <div
            className={`lg:col-span-7 xl:col-span-8 flex flex-col gap-4 ${
              activeTab !== "video" ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="relative w-full aspect-video min-h-[460px] sm:min-h-[540px] lg:min-h-[620px] rounded-3xl bg-slate-950 border border-white/15 overflow-hidden shadow-2xl flex flex-col">
              {/* Live Embedded WebRTC Video Frame */}
              <iframe
                src={jitsiUrl}
                allow="camera; microphone; display-capture; autoplay; clipboard-write"
                className="w-full h-full flex-1 border-0 rounded-3xl"
                title="In-App Secure Telehealth Call"
              />
            </div>

            {/* Quick Audio / Video Guidance Helper Bar */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Audio and video are encrypted end-to-end within this session. Zero session recordings are stored.
                </span>
              </div>
              <a
                href={jitsiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-blue-400 hover:underline font-semibold flex items-center gap-1 shrink-0"
              >
                <span>Pop-out Window</span>
                <Maximize2 className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT: LIVE CLINICAL TREATMENTS & SUGGESTIONS (4 or 5 Cols) */}
          {/* ========================================================= */}
          <div
            className={`lg:col-span-5 xl:col-span-4 flex flex-col gap-5 ${
              activeTab === "video" ? "hidden lg:flex" : "flex"
            }`}
          >
            {/* Consultation Context Banner */}
            {consultation && (
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Patient Intake File
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      consultation.urgency === "CRISIS" || consultation.q9SelfHarmFlag
                        ? "bg-red-500/20 text-red-300 border border-red-500/30 animate-pulse"
                        : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    }`}
                  >
                    {consultation.urgency}
                  </span>
                </div>
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <span>{consultation.patientAlias}</span>
                  <span className="font-mono text-xs text-amber-300">({consultation.patientCode})</span>
                </div>
                {consultation.assessmentScore !== null && consultation.assessmentScore !== undefined && (
                  <div className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-blue-400" />
                    <span>
                      {consultation.assessmentType}: <strong>{consultation.assessmentScore} pts</strong> (
                      {consultation.assessmentSeverity})
                    </span>
                  </div>
                )}
                <div className="text-xs text-slate-400 italic bg-slate-950/50 p-2.5 rounded-xl border border-white/5 line-clamp-3">
                  "{consultation.chiefComplaint}"
                </div>
              </div>
            )}

            {/* Desktop Sub-Tabs for Right Column: Live Chat vs Treatments */}
            <div className="flex bg-slate-900/90 p-1 rounded-2xl border border-white/10 gap-1 shadow-md">
              <button
                type="button"
                onClick={() => setRightPanelTab("chat")}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  rightPanelTab === "chat"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Live Chat</span>
              </button>
              <button
                type="button"
                onClick={() => setRightPanelTab("treatments")}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  rightPanelTab === "treatments"
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isDoctor ? "Treatments Workspace" : "Doctor's Care Plan"}</span>
              </button>
            </div>

            {/* Sub-view A: LIVE CHAT */}
            {rightPanelTab === "chat" && (
              <ConsultationChat
                roomId={roomId}
                consultationId={consultation?.id}
                patientCode={consultation?.patientCode}
                currentUserRole={isDoctor ? "DOCTOR" : "PATIENT"}
                currentUserName={
                  isDoctor
                    ? (currentUser?.name || "Dr. Attending")
                    : (consultation?.patientAlias || "Patient")
                }
                title="Consultation Live Chat"
                subtitle={`Secure messaging with ${
                  isDoctor
                    ? (consultation?.patientAlias || "Patient")
                    : (consultation?.doctor?.name ? "Dr. " + consultation.doctor.name : "Your Attending Clinician")
                }`}
              />
            )}

            {/* Sub-view B: DOCTOR TREATMENT & SUGGESTIONS WORKSPACE OR PATIENT CARE PLAN */}
            {rightPanelTab === "treatments" && (
              isDoctor ? (
              <div className="p-5 rounded-3xl bg-slate-900/90 border border-blue-500/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 text-white">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-black uppercase tracking-wider">
                      Send Treatments & Suggestions
                    </h3>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-300 border border-blue-500/30 font-semibold">
                    Doctor Workspace
                  </span>
                </div>

                <form onSubmit={handleSendTreatments} className="space-y-3.5">
                  {saveSuccessMsg && (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{saveSuccessMsg}</span>
                    </div>
                  )}

                  {saveError && (
                    <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{saveError}</span>
                    </div>
                  )}

                  {/* 1. Clinical Suggestions */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                      <span>1. Actionable Suggestions & Coping Homework</span>
                    </label>
                    <textarea
                      rows={3}
                      value={suggestions}
                      onChange={(e) => setSuggestions(e.target.value)}
                      placeholder="e.g. Practice 4-4-4-4 box breathing twice daily, 15-min sensory walks, 10 PM digital wind-down..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </div>

                  {/* 2. Treatment & Therapy Plan */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
                      <span>2. Therapeutic Treatment Plan</span>
                    </label>
                    <textarea
                      rows={3}
                      value={treatmentPlan}
                      onChange={(e) => setTreatmentPlan(e.target.value)}
                      placeholder="e.g. Cognitive restructuring for exam rumination, behavioral activation protocol, sleep restriction therapy..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    />
                  </div>

                  {/* 3. Prescriptions & Referrals */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Pill className="w-3.5 h-3.5 text-purple-400" />
                      <span>3. Prescriptions / Supplements / Medical Referrals</span>
                    </label>
                    <textarea
                      rows={2}
                      value={prescriptions}
                      onChange={(e) => setPrescriptions(e.target.value)}
                      placeholder="e.g. Melatonin 3mg before sleep for 5 days, Magnesium Glycinate, or referral to NIMHANS outpatient clinic..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-400"
                    />
                  </div>

                  {/* 4. Follow-Up Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-400" />
                      <span>4. Recommended Follow-Up Date</span>
                    </label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </div>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={savingNotes}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{savingNotes ? "Delivering..." : "Send Guidance Directly to Patient"}</span>
                  </button>
                </form>
              </div>
            ) : (
              /* PATIENT LIVE TREATMENT & SUGGESTIONS VIEWER */
              <div className="p-5 rounded-3xl bg-slate-900/90 border border-emerald-500/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 text-white">
                    <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <h3 className="text-sm font-black uppercase tracking-wider">
                      Doctor's Care Plan & Advice
                    </h3>
                  </div>
                  <button
                    onClick={copyCarePlanText}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors"
                  >
                    {copiedPlan ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPlan ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                {consultation?.suggestions || consultation?.treatmentPlan || consultation?.prescriptions ? (
                  <div className="space-y-3.5 text-xs">
                    {/* Suggestions Section */}
                    {consultation.suggestions && (
                      <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                          Coping Suggestions & Exercises
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.suggestions}
                        </p>
                      </div>
                    )}

                    {/* Treatment Plan Section */}
                    {consultation.treatmentPlan && (
                      <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
                          Therapeutic Treatment Plan
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.treatmentPlan}
                        </p>
                      </div>
                    )}

                    {/* Prescriptions Section */}
                    {consultation.prescriptions && (
                      <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-purple-400" />
                          Prescriptions & Medical Guidance
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.prescriptions}
                        </p>
                      </div>
                    )}

                    {/* Follow Up */}
                    {consultation.followUpDate && (
                      <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 text-blue-200 flex items-center justify-between">
                        <span className="text-[11px] font-semibold flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-400" />
                          Recommended Next Session:
                        </span>
                        <strong className="text-xs">
                          {new Date(consultation.followUpDate).toLocaleDateString("en-IN", {
                            dateStyle: "medium",
                          })}
                        </strong>
                      </div>
                    )}

                    {/* Quick Coping Actions */}
                    <div className="pt-2 flex flex-col gap-2">
                      <Link
                        href="/tools/journal"
                        className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-center text-xs border border-white/10 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Smile className="w-3.5 h-3.5 text-purple-400" />
                        <span>Log in Mood Journal</span>
                      </Link>
                      <Link
                        href="/tools/breathing"
                        className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-center text-xs border border-white/10 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Activity className="w-3.5 h-3.5 text-sky-400" />
                        <span>Start Guided Box Breathing</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center space-y-3 bg-slate-950/40 rounded-2xl border border-white/5">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                      <Clock className="w-5 h-5 animate-spin" />
                    </div>
                    <h4 className="text-xs font-bold text-white">Awaiting Doctor's Guidance</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Your clinician will send your personalized treatment plan, coping exercises, and recommendations during or at the end of this call.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
