import React from "react";
import Link from "next/link";
import {
  PhoneCall,
  Activity,
  Wind,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  Sparkles,
  Lock,
  WifiOff,
  AlertCircle,
  Smile,
  Compass,
  Moon,
  Flower2,
  HeartHandshake,
  Video,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { FALLBACK_HELPLINES } from "@/lib/initial-helplines";
import HelplineCard from "@/components/HelplineCard";

export default function HomePage() {
  const topHelplines = FALLBACK_HELPLINES.slice(0, 4);

  return (
    <div className="space-y-16 sm:space-y-24 animate-fade-in w-full pb-20">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION: Professional, Empathetic & Authoritative                 */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-6 sm:pt-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
          {/* Eyebrow Institutional Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider backdrop-blur-xl shadow-lg shadow-amber-950/20">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>VTU Topic 43 • Clinical & Student Wellness Sanctuary</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
            A Quiet Space for Calm, Healing &{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-blue-400">
              24/7 Crisis Support
            </span>
          </h1>

          {/* Reassuring Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-slate-300 max-w-2xl leading-relaxed font-normal">
            Free, confidential, and evidence-based mental health support for students and citizens. Access verified national helplines, clinical screening (PHQ-9 / GAD-7), somatic grounding, and confidential consultations with licensed practitioners.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2 w-full sm:w-auto">
            <a
              href="tel:14416"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-crisis-600 hover:bg-crisis-500 text-white font-black text-sm shadow-xl shadow-crisis-600/30 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 ring-2 ring-crisis-500/40"
            >
              <PhoneCall className="w-4 h-4 animate-bounce shrink-0" />
              <span>24/7 Crisis Call (14416)</span>
            </a>

            <Link
              href="/assessments"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white font-bold text-sm border border-white/20 backdrop-blur-xl flex items-center justify-center gap-2 shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              <Activity className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Take Clinical Screening</span>
            </Link>

            <Link
              href="/consultation"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-blue-600/90 hover:bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 border border-blue-400/30"
            >
              <HeartHandshake className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Connect with Doctor</span>
            </Link>
          </div>

          {/* Key Assurance Metrics Bar */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-medium text-slate-400 border-t border-white/10 w-full">
            <span className="flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              100% Confidential • Zero PII Required
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <PhoneCall className="w-4 h-4 text-crisis-400" />
              Govt-Verified 24/7 Helplines
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <WifiOff className="w-4 h-4 text-blue-400" />
              Offline PWA Ready
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Lock className="w-4 h-4 text-amber-400" />
              Client-Side AES-256 Encryption
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. DIRECT ACCESS CLINICAL & SOMATIC ACTION BUTTONS                        */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Core Clinical & Self-Help Services</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Direct Access Support Modules
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Select any clinical or somatic action below for immediate support, evaluation, or de-escalation.
            </p>
          </div>
        </div>

        {/* 6 High-Impact Proper Buttons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Button 1: Emergency Helplines */}
          <Link
            href="/helplines"
            className="group p-6 rounded-3xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-crisis-500/50 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-crisis-950/30"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-crisis-600/20 text-crisis-400 border border-crisis-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-crisis-500/15 text-crisis-300 border border-crisis-500/20">
                  24/7 Verified
                </span>
              </div>
              <div>
                <h3 className="text-lg font-black text-white group-hover:text-crisis-300 transition-colors">
                  Helpline Directory
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Direct one-tap dialing for Tele-MANAS (14416), KIRAN (1800-599-0019), and NIMHANS. 100% offline-ready cache.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-crisis-400 group-hover:text-crisis-300 pt-2 border-t border-white/5">
              <span>Open Helplines Directory</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Button 2: Clinical Screening */}
          <Link
            href="/assessments"
            className="group p-6 rounded-3xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-blue-500/50 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-950/30"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/20">
                  PHQ-9 & GAD-7
                </span>
              </div>
              <div>
                <h3 className="text-lg font-black text-white group-hover:text-blue-300 transition-colors">
                  Clinical Self-Screening
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Validated screening questionnaires for depression and generalized anxiety with automated severity tiers and safety triage.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400 group-hover:text-blue-300 pt-2 border-t border-white/5">
              <span>Start Assessment</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Button 3: Connect with Doctor */}
          <Link
            href="/consultation"
            className="group p-6 rounded-3xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-amber-500/50 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-950/30"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/20">
                  Zero-PII Anonymous
                </span>
              </div>
              <div>
                <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                  Connect with Doctor
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Confidential consultation with licensed psychiatrists and student psychologists. Encrypted WebRTC telehealth rooms.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:text-amber-300 pt-2 border-t border-white/5">
              <span>Request Consultation</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Button 4: Guided Box Breathing */}
          <Link
            href="/tools/breathing"
            className="group p-6 rounded-3xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-sky-500/50 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-sky-950/30"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-400/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Wind className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/20">
                  4-4-4-4 Cadence
                </span>
              </div>
              <div>
                <h3 className="text-lg font-black text-white group-hover:text-sky-300 transition-colors">
                  Guided Box Breathing
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Calibrated visual breathing circle (Inhale 4s, Hold 4s, Exhale 4s, Hold 4s) with soothing audio synthesized theta frequencies.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400 group-hover:text-sky-300 pt-2 border-t border-white/5">
              <span>Launch Box Breathing</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Button 5: 5-4-3-2-1 Sensory Grounding */}
          <Link
            href="/tools/grounding"
            className="group p-6 rounded-3xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-emerald-500/50 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-950/30"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Flower2 className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                  Panic De-Escalation
                </span>
              </div>
              <div>
                <h3 className="text-lg font-black text-white group-hover:text-emerald-300 transition-colors">
                  5-4-3-2-1 Grounding
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Step-by-step interactive sensory checklist to halt racing thoughts, panic attacks, and severe exam anxiety in real time.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:text-emerald-300 pt-2 border-t border-white/5">
              <span>Start Grounding Exercise</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Button 6: Mood & Wellness Journal */}
          <Link
            href="/tools/journal"
            className="group p-6 rounded-3xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-purple-500/50 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-950/30"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-400/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Smile className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/20">
                  AES-256 Storage
                </span>
              </div>
              <div>
                <h3 className="text-lg font-black text-white group-hover:text-purple-300 transition-colors">
                  Encrypted Mood Journal
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Log daily emotional check-ins, sleep quality, and reflection notes. 100% zero-knowledge encrypted on your local device.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400 group-hover:text-purple-300 pt-2 border-t border-white/5">
              <span>Open Mood Journal</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. IMMEDIATE 24/7 EMERGENCY CRISIS DISPATCH                               */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/85 border border-crisis-500/40 backdrop-blur-2xl text-white shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crisis-500/20 text-crisis-300 text-xs font-bold uppercase tracking-wider border border-crisis-500/30">
                <ShieldAlert className="w-3.5 h-3.5 text-crisis-400" />
                <span>Immediate 24/7 Emergency Crisis Helplines</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                In Acute Distress, Exam Panic, or Need Someone to Talk to?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Trained clinical psychologists and crisis counselors are available 24/7 across Karnataka and India in multiple regional languages.
              </p>
            </div>

            <Link
              href="/helplines"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-white/10 flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>View All 11+ Helplines</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Quick-Dial Emergency Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Tele-MANAS */}
            <div className="p-4 rounded-2xl bg-crisis-950/40 border border-crisis-600/40 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-crisis-600 text-white">
                    24/7 Toll-Free
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">MoHFW Govt</span>
                </div>
                <h3 className="text-sm font-bold text-white">Tele-MANAS</h3>
                <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                  National Tele Mental Health Programme of India. 20+ regional languages.
                </p>
              </div>
              <a
                href="tel:14416"
                className="w-full py-2 rounded-xl bg-crisis-600 hover:bg-crisis-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Dial 14416</span>
              </a>
            </div>

            {/* KIRAN */}
            <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-600 text-white">
                    24/7 Rehabilitation
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">DEPwD Govt</span>
                </div>
                <h3 className="text-sm font-bold text-white">KIRAN Helpline</h3>
                <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                  Early screening, psychological first aid, and emotional crisis management.
                </p>
              </div>
              <a
                href="tel:18005990019"
                className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>1800-599-0019</span>
              </a>
            </div>

            {/* NIMHANS */}
            <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                    Karnataka / National
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Bengaluru</span>
                </div>
                <h3 className="text-sm font-bold text-white">NIMHANS Helpline</h3>
                <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                  Premier psychosocial student support and clinical psychiatric consultation.
                </p>
              </div>
              <a
                href="tel:08046110007"
                className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>080-46110007</span>
              </a>
            </div>

            {/* Emergency 112 */}
            <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black">
                    Immediate Dispatch
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">All-India</span>
                </div>
                <h3 className="text-sm font-bold text-white">National Emergency (112)</h3>
                <p className="text-[11px] text-slate-300 leading-tight mt-0.5">
                  Immediate emergency police, medical trauma, and ambulance dispatch.
                </p>
              </div>
              <a
                href="tel:112"
                className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-md transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-slate-950" />
                <span>Dial 112</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. FOUR CORE CLINICAL PILLARS (Clean Architectural Grid)                   */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Platform Architecture
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Four Pillars of Care & Support
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Engineered with privacy-first standards, offline PWA capability, and clinical safety triage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1: Clinical Self-Assessments */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col justify-between space-y-6 hover:border-blue-400/30 transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-400/30">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block">
                  Module B • Clinical Screener
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                  PHQ-9 & GAD-7 Standard Assessments
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Take standardized psychiatric self-screenings for Depression (PHQ-9) and Generalized Anxiety (GAD-7). Features automatic scoring calculation, severity tier breakdown, and immediate crisis safety interception with Question 9 self-harm escalation.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">0-27 Depression Scale</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">0-21 Anxiety Scale</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">Question 9 Triage</span>
              </div>
            </div>

            <Link
              href="/assessments"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors pt-2"
            >
              <span>Begin Self-Screening Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Pillar 2: Confidential Doctor Consultation & Telehealth */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col justify-between space-y-6 hover:border-amber-400/30 transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-400/30">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block">
                  Module C • Tele-Consultation
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Confidential Doctor Intake & Video Sessions
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Connect directly with licensed psychiatrists and student stress psychologists. Supports 100% anonymous intake using private Patient Tracking Codes (PT-XXXX) without revealing personal identity, with encrypted WebRTC video rooms and longitudinal follow-up care plans.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">Anonymous Mode</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">WebRTC Video Room</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">Kannada & English</span>
              </div>
            </div>

            <Link
              href="/consultation"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-400 hover:text-amber-300 transition-colors pt-2"
            >
              <span>Connect with a Verified Doctor</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Pillar 3: Somatic Grounding & Coping Suite */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col justify-between space-y-6 hover:border-emerald-400/30 transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-400/30">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">
                  Module D • Somatic De-escalation
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Guided Breathing, Grounding & Mood Journal
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Calibrated 4-4-4-4 box breathing pacing with audio synthesized 432Hz theta frequencies, an interactive 5-4-3-2-1 panic attack grounding checklist, and an encrypted client-side daily mood tracker with zero-knowledge AES-256 storage.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">Box Breathing (4-4-4-4)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">5-4-3-2-1 Sensory</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">AES-256 Encryption</span>
              </div>
            </div>

            <Link
              href="/tools"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors pt-2"
            >
              <span>Explore Interactive Coping Tools</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Pillar 4: Verified Helplines Directory & Offline PWA */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col justify-between space-y-6 hover:border-purple-400/30 transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-400/30">
                <PhoneCall className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider block">
                  Module A • Emergency Directory
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Verified Helplines & 100% Offline Access
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Directory of 11+ verified government and non-profit mental health helplines in India and Karnataka. Real-time search by concern (Depression, Suicide, Exam Stress, Substance Abuse), language filtering, and offline IndexedDB persistence.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">IndexedDB Offline Sync</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">1-Tap Dialing</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/5">Multi-Lingual Coverage</span>
              </div>
            </div>

            <Link
              href="/helplines"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-purple-400 hover:text-purple-300 transition-colors pt-2"
            >
              <span>Search Helpline Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. PATIENT-TO-DOCTOR CONNECTION JOURNEY (Visual Flow)                    */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-950/80 border border-white/10 backdrop-blur-2xl text-white shadow-2xl space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Clinical Journey
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How Patients Connect with Doctors Confidentially
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              A private, respectful 3-step bridge designed to eliminate stigma and fear of judgment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/10 space-y-3 relative">
              <span className="text-2xl font-black font-mono text-amber-400">01</span>
              <h3 className="text-base font-bold text-white">Anonymous Intake Request</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Choose a doctor or triage pool, select your preferred language (Kannada, English, Hindi), and describe what you are going through. No real name or phone number is required.
              </p>
              <div className="text-[11px] font-mono text-amber-300/90 pt-1">
                Receive private code: <strong>PT-XXXX</strong>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/10 space-y-3 relative">
              <span className="text-2xl font-black font-mono text-blue-400">02</span>
              <h3 className="text-base font-bold text-white">Doctor Review & Scheduling</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The licensed clinician reviews your intake notes and attached PHQ-9/GAD-7 score in the secure clinical portal, assigns an appointment slot, and prepares an encrypted video room.
              </p>
              <div className="text-[11px] font-mono text-blue-300/90 pt-1">
                Average triage: <strong>2 - 4 Hours</strong>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/10 space-y-3 relative">
              <span className="text-2xl font-black font-mono text-emerald-400">03</span>
              <h3 className="text-base font-bold text-white">Live Telehealth & Care Plan</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Enter your Patient Code on the track page and click <strong>"Join Telehealth Room"</strong> to speak with the doctor directly. After the session, review your personalized clinical coping plan.
              </p>
              <div className="text-[11px] font-mono text-emerald-300/90 pt-1">
                Direct WebRTC • <strong>Zero App Install</strong>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10">
            <span className="text-xs text-slate-400">
              Protected under the Indian Mental Healthcare Act (MHCA 2017)
            </span>
            <div className="flex items-center gap-3">
              <Link
                href="/consultation"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors"
              >
                Request Intake Consultation
              </Link>
              <Link
                href="/consultation?tab=track"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-white/10 transition-colors"
              >
                Track Existing Code
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. FEATURED 24/7 HELPLINES SPOTLIGHT                                      */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Emergency Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Top Verified Helplines Spotlight
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              All numbers have been verified for toll-free routing, psychiatric counselor availability, and regional language support.
            </p>
          </div>
          <Link
            href="/helplines"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-400 hover:underline shrink-0"
          >
            <span>Explore All 11+ Helplines & Filters</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topHelplines.map((helpline) => (
            <HelplineCard key={helpline.id} helpline={helpline} />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. PSYCHOEDUCATION & STIGMA REDUCTION                                     */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-xl text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider border border-purple-400/30">
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>Module E • Destigmatization</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Debunking Myths & Navigating University Stress
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Explore interactive myth-busting flip cards and evidence-based guides addressing VTU exam burnout, sleep hygiene, placement anxiety, and how to support a peer in distress.
            </p>
          </div>

          <Link
            href="/education"
            className="px-6 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-purple-600/30 flex items-center gap-2 shrink-0 transition-all transform hover:-translate-y-0.5"
          >
            <span>Browse Awareness Articles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. PRIVACY, SAFETY & ETHICAL COMPLIANCE STANDARDS                         */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-lg flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Zero Account Needed</h4>
              <p className="text-[11px] text-slate-400">No email, phone, or name logged</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-lg flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 shrink-0">
              <WifiOff className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">100% Offline Ready</h4>
              <p className="text-[11px] text-slate-400">IndexedDB local helpline cache</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-lg flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-crisis-500/20 text-crisis-400 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Quick Exit Panic Mode</h4>
              <p className="text-[11px] text-slate-400">Tap ESC 2x to safely redirect</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-lg flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">AES-256 Storage</h4>
              <p className="text-[11px] text-slate-400">Encrypted personal mood notes</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
