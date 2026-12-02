"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  HeartHandshake,
  UserCheck,
  ShieldCheck,
  Clock,
  Video,
  PhoneCall,
  Calendar,
  AlertTriangle,
  Copy,
  Check,
  Search,
  Sparkles,
  ArrowRight,
  Info,
  ExternalLink,
  Languages,
  CheckCircle2,
  Lock,
  Pill,
  Lightbulb,
  Send,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import ConsultationChat from "@/components/ConsultationChat";

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  bio: string | null;
  availableHours: string | null;
  licenseNumber: string | null;
}

interface ConsultationDetails {
  id: string;
  patientCode: string;
  patientAlias: string;
  urgency: string;
  preferredLanguage: string;
  chiefComplaint: string;
  assessmentType: string | null;
  assessmentScore: number | null;
  assessmentSeverity: string | null;
  q9SelfHarmFlag: boolean;
  status: "PENDING" | "ACCEPTED" | "COMPLETED" | "CANCELLED";
  scheduledAt: string | null;
  telehealthLink: string | null;
  doctorMessage: string | null;
  clinicalSummary: string | null;
  treatmentPlan?: string | null;
  prescriptions?: string | null;
  suggestions?: string | null;
  followUpDate?: string | null;
  createdAt: string;
  doctor?: {
    name: string;
    specialization: string;
    hospital: string;
    availableHours?: string;
  } | null;
}

function ConsultationContent() {
  const searchParams = useSearchParams();

  // URL query params from assessment results
  const paramType = searchParams.get("type");
  const paramScore = searchParams.get("score");
  const paramSeverity = searchParams.get("severity");
  const paramQ9 = searchParams.get("q9") === "true";
  const paramUrgency = searchParams.get("urgency");
  const initialCode = searchParams.get("code") || "";

  const [activeTab, setActiveTab] = useState<"request" | "track">(
    initialCode ? "track" : "request"
  );

  // Doctors list
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Request form state
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [patientAlias, setPatientAlias] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [urgency, setUrgency] = useState<"ROUTINE" | "URGENT" | "CRISIS">(
    paramUrgency === "CRISIS" || paramQ9 ? "CRISIS" : "ROUTINE"
  );
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [attachAssessment, setAttachAssessment] = useState(Boolean(paramType && paramScore));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdResult, setCreatedResult] = useState<{
    patientCode: string;
    consultationId: string;
    doctorName: string;
  } | null>(null);

  // Tracking state
  const [trackCode, setTrackCode] = useState(initialCode);
  const [isSearching, setIsSearching] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [consultation, setConsultation] = useState<ConsultationDetails | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Registered patient account state
  const [patientAccount, setPatientAccount] = useState<{
    id: string;
    patientCode: string;
    name: string;
    email: string;
    phone: string | null;
  } | null>(null);

  useEffect(() => {
    fetchDoctors();
    checkPatientSession();
    if (initialCode) {
      handleLookup(initialCode);
    }
  }, []);

  const checkPatientSession = async () => {
    try {
      const res = await fetch("/api/patient/me");
      if (res.ok) {
        const data = await res.json();
        if (data.patient) {
          setPatientAccount({
            id: data.patient.id,
            patientCode: data.patient.patientCode,
            name: data.patient.name,
            email: data.patient.contactEmail,
            phone: data.patient.phone,
          });
          setIsAnonymous(false);
          setPatientAlias(data.patient.name);
          setContactEmail(data.patient.contactEmail || "");
          if (data.patient.phone) setContactPhone(data.patient.phone);
          if (!initialCode) setTrackCode(data.patient.patientCode);
        }
      }
    } catch {}
  };

  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const res = await fetch("/api/doctors");
      const data = await res.json();
      if (data.success && data.doctors) {
        setDoctors(data.doctors);
      }
    } catch (err) {
      console.error("Failed to load doctor roster:", err);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!chiefComplaint.trim()) {
      setSubmitError("Please share a brief note on what you are experiencing.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        doctorId: selectedDoctorId || null,
        patientCode: patientAccount?.patientCode || undefined,
        isAnonymous,
        patientAlias: isAnonymous ? (patientAlias || "Anonymous Student") : (patientAlias || patientAccount?.name || "Patient"),
        contactEmail: !isAnonymous ? (contactEmail || patientAccount?.email || null) : null,
        contactPhone: !isAnonymous ? (contactPhone || patientAccount?.phone || null) : null,
        preferredLanguage,
        urgency,
        chiefComplaint,
      };

      if (attachAssessment && paramType && paramScore) {
        payload.assessmentType = paramType;
        payload.assessmentScore = parseInt(paramScore, 10);
        payload.assessmentSeverity = paramSeverity;
        payload.q9SelfHarmFlag = paramQ9;
      }

      const res = await fetch("/api/consultations/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit consultation request.");
      }

      if (typeof window !== "undefined" && data.patientCode) {
        localStorage.setItem("lunar_patient_code", data.patientCode);
      }

      setCreatedResult({
        patientCode: data.patientCode,
        consultationId: data.consultationId,
        doctorName: data.assignedDoctor,
      });

      // Clear complaint
      setChiefComplaint("");
    } catch (err: any) {
      setSubmitError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLookup = async (codeToSearch?: string) => {
    const code = (codeToSearch || trackCode).trim().toUpperCase();
    if (!code) {
      setTrackError("Please enter your Patient Code.");
      return;
    }

    setTrackError("");
    setIsSearching(true);
    try {
      const res = await fetch(`/api/consultations/status?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No consultation found.");
      }
      setConsultation(data.consultation);
    } catch (err: any) {
      setConsultation(null);
      setTrackError(err.message || "Could not find consultation record.");
    } finally {
      setIsSearching(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold">
            <HeartHandshake className="w-4 h-4 text-blue-400" />
            <span>Confidential Clinical Consultation & Telehealth</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Connect with a Verified Doctor or Counselor
          </h1>

          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Speak with licensed clinical psychologists and NIMHANS-affiliated youth psychiatrists in a safe, confidential environment. Choose between <strong>complete anonymous mode</strong> or direct appointment reminders.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300 font-medium">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              Zero-PII Anonymous Option
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <Video className="w-4 h-4" />
              Encrypted Peer-to-Peer Telehealth
            </span>
            <span className="flex items-center gap-1.5 text-blue-300">
              <Languages className="w-4 h-4" />
              Kannada, English, Hindi, Tamil
            </span>
          </div>
        </div>
      </div>

      {/* Patient Account Status Banner */}
      {patientAccount ? (
        <div className="p-4 rounded-2xl bg-blue-950/70 border border-blue-500/40 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300 shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>Signed in as {patientAccount.name}</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 font-bold">
                  {patientAccount.patientCode}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Your consultation will be linked directly to your profile. Your doctor will see your real name and contact details.
              </p>
            </div>
          </div>
          <Link
            href="/patient-portal"
            className="text-xs font-semibold text-blue-300 hover:text-white underline shrink-0"
          >
            Manage Profile →
          </Link>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-white/10 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-slate-400 shrink-0">
              <Lock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-sm font-bold">
                Have a Patient Account?
              </div>
              <p className="text-xs text-slate-400">
                Sign in so your assigned doctor can see your name, contact email, and phone directly.
              </p>
            </div>
          </div>
          <Link
            href="/patient-portal"
            className="px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/30 text-blue-300 hover:text-white text-xs font-bold transition-colors shrink-0 text-center"
          >
            Patient Sign In / Register →
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div className="flex p-1.5 bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-white/10">
        <button
          onClick={() => setActiveTab("request")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === "request"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Request New Consultation</span>
        </button>

        <button
          onClick={() => setActiveTab("track")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === "track"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Track Consultation & Join Session</span>
        </button>
      </div>

      {/* SUCCESS CONFIRMATION MODAL / BANNER */}
      {createdResult && (
        <div className="p-6 rounded-3xl bg-emerald-950/80 border-2 border-emerald-500/80 backdrop-blur-xl text-white shadow-2xl space-y-4 animate-fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/20 rounded-2xl border border-emerald-400/40 text-emerald-300">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-black text-emerald-200">
                  Consultation Request Submitted!
                </h3>
                <p className="text-xs text-emerald-300/80">
                  Assigned to: <strong>{createdResult.doctorName}</strong>
                </p>
              </div>
            </div>
            <button
              onClick={() => setCreatedResult(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-emerald-500/40 space-y-2">
            <p className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
              Your Private Patient Tracking Code:
            </p>
            <div className="flex items-center justify-between gap-4">
              <span className="text-2xl sm:text-3xl font-mono font-black text-amber-300 tracking-wider">
                {createdResult.patientCode}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(createdResult.patientCode)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? "Copied!" : "Copy Code"}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed pt-1">
              Save this code! You can use it anytime under the <strong>"Track Consultation"</strong> tab to check your doctor's confirmation, read their preparation note, and tap <strong>"Join Telehealth Room"</strong> when scheduled.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Link
              href={`/tools/journal?code=${createdResult.patientCode}`}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs flex items-center gap-1.5 border border-amber-400/30 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Open Mood Journal (Linked)</span>
            </Link>
            <button
              onClick={() => {
                setTrackCode(createdResult.patientCode);
                setActiveTab("track");
                handleLookup(createdResult.patientCode);
                setCreatedResult(null);
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
            >
              <span>View Appointment Status Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: REQUEST CONSULTATION */}
      {activeTab === "request" && (
        <form
          onSubmit={handleRequestSubmit}
          className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 text-white shadow-2xl space-y-6"
        >
          {submitError && (
            <div className="p-4 rounded-2xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Linked Screening Context Badge */}
          {paramType && paramScore && (
            <div className="p-4 rounded-2xl bg-blue-950/60 border border-blue-500/40 text-blue-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300">
                    Clinical Screening Attached
                  </h4>
                  <p className="text-xs text-blue-100/90 font-medium">
                    {paramType} Screener: Score {paramScore} ({paramSeverity})
                    {paramQ9 && " • Passive Self-Harm Flagged"}
                  </p>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={attachAssessment}
                  onChange={(e) => setAttachAssessment(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-white/20 focus:ring-blue-500"
                />
                <span>Share score with doctor</span>
              </label>
            </div>
          )}

          {/* Step 1: Select Clinician */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              1. Select a Verified Clinician or Triage Pool
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                onClick={() => setSelectedDoctorId("")}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedDoctorId === ""
                    ? "bg-blue-600/30 border-blue-500 shadow-md ring-2 ring-blue-500/30"
                    : "bg-slate-800/60 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-blue-300">Fastest Response</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold">
                    Triage
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">First Available Clinician</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Automatically routes your intake to the first on-duty counselor or crisis specialist.
                </p>
              </div>

              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoctorId(doc.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedDoctorId === doc.id
                      ? "bg-blue-600/30 border-blue-500 shadow-md ring-2 ring-blue-500/30"
                      : "bg-slate-800/60 border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-amber-300 line-clamp-1">{doc.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                      Verified
                    </span>
                  </div>
                  <h4 className="text-xs font-medium text-slate-300 line-clamp-1">{doc.specialization}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {doc.hospital} • {doc.bio || "Clinical Psychology Practitioner"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Privacy Mode & Patient Identity */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              2. Privacy & Contact Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsAnonymous(true)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  isAnonymous
                    ? "bg-emerald-950/40 border-emerald-500 text-white ring-2 ring-emerald-500/30"
                    : "bg-slate-800/60 border-white/10 text-slate-400"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                  <Lock className="w-4 h-4" />
                  <span>Anonymous Student Mode</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Zero phone or email required. You track appointments and join video calls purely using your private Patient Code.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIsAnonymous(false)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  !isAnonymous
                    ? "bg-blue-950/40 border-blue-500 text-white ring-2 ring-blue-500/30"
                    : "bg-slate-800/60 border-white/10 text-slate-400"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-blue-300">
                  <UserCheck className="w-4 h-4" />
                  <span>Provide Contact Details</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Receive email / SMS calendar invites and clinical reminders when the doctor confirms your session.
                </p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  {isAnonymous ? "Preferred Alias / Pseudonym (Optional)" : "Full Name"}
                </label>
                <input
                  type="text"
                  value={patientAlias}
                  onChange={(e) => setPatientAlias(e.target.value)}
                  placeholder={isAnonymous ? "e.g. Hopeful Stargazer or Priya" : "e.g. Rahul Sharma"}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {!isAnonymous && (
                <>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="student@vtu.ac.in"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required={!isAnonymous}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98450 XXXXX"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Step 3: Preferred Language & Urgency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                3. Preferred Counseling Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="English">English</option>
                <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                <option value="Hindi">Hindi (हिंदी)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Telugu">Telugu (తెలుగు)</option>
                <option value="Marathi">Marathi (मराठी)</option>
                <option value="Malayalam">Malayalam (മലയാളം)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                4. Urgency Tier
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ROUTINE">Routine Support (Within 24 Hours)</option>
                <option value="URGENT">Urgent Care (Within 4 Hours - High Anxiety / Panic)</option>
                <option value="CRISIS">Crisis / Self-Harm Triage (Immediate Clinician Response)</option>
              </select>
            </div>
          </div>

          {/* Step 4: Chief Complaint / Message */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              5. What are you going through? (Confidential)
            </label>
            <textarea
              rows={4}
              value={chiefComplaint}
              onChange={(e) => setChiefComplaint(e.target.value)}
              placeholder="e.g., I have been feeling intense anxiety before final semester exams, trouble sleeping for the past 2 weeks, racing thoughts, and feeling hopeless. Looking for guidance on coping..."
              className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-white/10 text-white text-xs sm:text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-[11px] text-slate-400">
              All communications are strictly protected under the Indian Mental Healthcare Act (MHCA 2017) and encrypted.
            </p>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Zero-judgment clinical sanctuary</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {isSubmitting ? "Submitting Secure Request..." : "Submit Consultation Request"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: TRACK CONSULTATION */}
      {activeTab === "track" && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 text-white shadow-2xl space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-white">Track Your Consultation Status</h2>
            <p className="text-xs text-slate-300">
              Enter your confidential Patient Code (e.g., <strong>PT-1042</strong>) to view your doctor's schedule, read their notes, and join your secure telehealth session.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                placeholder="Enter Patient Code (e.g. PT-1042)"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-white/10 text-white font-mono text-sm tracking-wider uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={() => handleLookup()}
              disabled={isSearching}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <Search className="w-4 h-4" />
              <span>{isSearching ? "Searching..." : "Lookup Status"}</span>
            </button>
          </div>

          {trackError && (
            <div className="p-4 rounded-2xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{trackError}</span>
            </div>
          )}

          {/* Consultation Record Card */}
          {consultation && (
            <div className="p-6 rounded-2xl bg-slate-800/80 border border-white/10 space-y-6 animate-fade-in">
              {/* Header Status Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Patient Reference Code
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-black font-mono text-amber-300">
                      {consultation.patientCode}
                    </span>
                    <span className="text-xs text-slate-300">({consultation.patientAlias})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {consultation.status === "PENDING" && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      Pending Doctor Review
                    </span>
                  )}
                  {consultation.status === "ACCEPTED" && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Appointment Confirmed
                    </span>
                  )}
                  {consultation.status === "COMPLETED" && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-400/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Consultation Completed
                    </span>
                  )}
                </div>
              </div>

              {/* Doctor Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Assigned Clinician
                  </span>
                  <h4 className="text-sm font-bold text-white">
                    {consultation.doctor?.name || "Triage Clinical Staff"}
                  </h4>
                  <p className="text-xs text-slate-300">
                    {consultation.doctor?.specialization || "Clinical Triage & Assessment"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {consultation.doctor?.hospital || "VTU Mental Health Sanctuary"}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Scheduled Session Time
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {consultation.scheduledAt
                        ? new Date(consultation.scheduledAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : "Awaiting Clinician Schedule Slot"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Preferred Language: <strong>{consultation.preferredLanguage}</strong> • Urgency:{" "}
                    <strong>{consultation.urgency}</strong>
                  </p>
                </div>
              </div>

              {/* Doctor's Message or Telehealth Action */}
              {consultation.status === "ACCEPTED" && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-950/80 to-indigo-950/80 border border-blue-500/50 space-y-4">
                  <div className="flex items-start gap-3">
                    <Video className="w-6 h-6 text-blue-400 shrink-0 mt-0.5 animate-pulse" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-blue-200">
                        Secure Telehealth Video Session Ready
                      </h4>
                      {consultation.doctorMessage ? (
                        <p className="text-xs text-slate-200 leading-relaxed italic">
                          "{consultation.doctorMessage}"
                        </p>
                      ) : (
                        <p className="text-xs text-slate-300">
                          Your doctor has prepared the private video room. Please join 2 minutes before the scheduled time in a quiet space.
                        </p>
                      )}
                    </div>
                  </div>

                  {consultation.telehealthLink && (() => {
                    const inAppRoomUrl = consultation.telehealthLink.startsWith("/telehealth/")
                      ? consultation.telehealthLink
                      : `/telehealth/${consultation.telehealthLink.replace(/.*meet\.jit\.si\//, "")}`;

                    return (
                      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                        <Link
                          href={inAppRoomUrl}
                          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-blue-600/40 transition-all transform hover:-translate-y-0.5"
                        >
                          <Video className="w-4 h-4 animate-pulse" />
                          <span>🎥 Join In-App Video Call</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                        </Link>

                        <a
                          href="tel:14416"
                          className="w-full sm:w-auto px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 border border-white/10"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-crisis-400" />
                          <span>Need Phone Callback? Call 14416</span>
                        </a>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Doctor's Treatments, Prescriptions & Suggestions */}
              {(consultation.treatmentPlan || consultation.suggestions || consultation.prescriptions || consultation.clinicalSummary) && (
                <div className="p-6 rounded-3xl bg-slate-900/95 border-2 border-emerald-500/50 text-white shadow-2xl space-y-4 animate-fade-in">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">
                          Doctor's Care Plan & Prescribed Guidance
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Prescribed by {consultation.doctor?.name || "Attending Clinician"} {consultation.doctor?.specialization ? `(${consultation.doctor.specialization})` : ""}
                        </p>
                      </div>
                    </div>
                    {consultation.followUpDate && (
                      <span className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center gap-1.5 font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        Next Follow-up: {new Date(consultation.followUpDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Suggestions */}
                    {consultation.suggestions && (
                      <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                          Actionable Suggestions & Homework
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.suggestions}
                        </p>
                      </div>
                    )}

                    {/* Treatment Plan */}
                    {consultation.treatmentPlan && (
                      <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <HeartHandshake className="w-3.5 h-3.5 text-emerald-400" />
                          Therapeutic Treatment Plan
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.treatmentPlan}
                        </p>
                      </div>
                    )}

                    {/* Prescriptions */}
                    {consultation.prescriptions && (
                      <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-1.5 md:col-span-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-purple-400" />
                          Prescriptions & Medical Guidance
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.prescriptions}
                        </p>
                      </div>
                    )}

                    {/* Clinical Summary */}
                    {consultation.clinicalSummary && !consultation.treatmentPlan && !consultation.suggestions && (
                      <div className="p-4 rounded-2xl bg-slate-950/50 border border-white/10 space-y-1.5 md:col-span-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Clinical Summary
                        </span>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                          {consultation.clinicalSummary}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Quick Action Links for Care Plan */}
                  <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2.5">
                    <Link
                      href="/tools/journal"
                      className="px-4 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/40 text-purple-200 font-bold text-xs border border-purple-400/30 flex items-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                      <span>Log in Doctor-Monitored Mood Journal</span>
                    </Link>
                    <Link
                      href="/tools/breathing"
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 transition-colors"
                    >
                      Practice 4-4-4-4 Breathing
                    </Link>
                    <Link
                      href="/tools/grounding"
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 transition-colors"
                    >
                      5-4-3-2-1 Sensory Grounding
                    </Link>
                  </div>
                </div>
              )}

              {/* If Pending: Friendly wait notice */}
              {consultation.status === "PENDING" && (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs leading-relaxed space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-amber-400" />
                    Intake Request Under Review:
                  </p>
                  <p>
                    Your clinical intake has been safely received. The attending counselor is reviewing your notes. Response time for {consultation.urgency.toLowerCase()} tier is typically within 2-4 hours. You can bookmark this page or keep your code handy.
                  </p>
                </div>
              )}

              {/* If Completed: Care plan & advice */}
              {consultation.status === "COMPLETED" && (
                <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-100 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Post-Consultation Clinical Care Plan & Guidance
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                    {consultation.clinicalSummary || "Consultation successfully concluded with clinical counselor."}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <Link
                      href="/tools/breathing"
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
                    >
                      Practice Guided Breathing
                    </Link>
                    <Link
                      href="/tools/grounding"
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
                    >
                      5-4-3-2-1 Sensory Grounding
                    </Link>
                  </div>
                </div>
              )}

              {/* LIVE CHAT COMMUNICATION WITH DOCTOR */}
              <div className="pt-2">
                <ConsultationChat
                  consultationId={consultation.id}
                  roomId={consultation.telehealthLink?.replace(/.*meet\.jit\.si\//, "").replace(/^\/telehealth\//, "")}
                  patientCode={consultation.patientCode}
                  currentUserRole="PATIENT"
                  currentUserName={consultation.patientAlias || "Patient"}
                  title={`Live Chat with Dr. ${consultation.doctor?.name || "Attending Clinician"}`}
                  subtitle="Direct message thread with your counselor. Messages are saved securely to your consultation file."
                />
              </div>

              {/* Original Complaint Context */}
              <div className="pt-2 border-t border-white/10 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Intake Notes Recorded
                </span>
                <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-900/40 p-3 rounded-xl border border-white/5">
                  "{consultation.chiefComplaint}"
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ConsultationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-16 text-center text-white">
          <p className="text-sm font-semibold animate-pulse">Loading Consultation Sanctuary...</p>
        </div>
      }
    >
      <ConsultationContent />
    </Suspense>
  );
}
