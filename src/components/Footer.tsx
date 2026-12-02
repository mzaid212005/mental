import React from "react";
import Link from "next/link";
import { ShieldCheck, HeartHandshake, AlertTriangle, PhoneCall, ExternalLink, Lock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-slate-950/95 text-slate-300 border-t border-white/10 backdrop-blur-2xl transition-colors">
      {/* Prominent Statutory Clinical Screening & Medical Disclaimer Banner */}
      <div className="bg-amber-950/50 border-b border-amber-500/20 text-amber-200/90 py-4 sm:py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300">
              Statutory Clinical Screening & Medical Disclaimer
            </h4>
            <p className="text-xs leading-relaxed text-amber-200/80">
              This application, including the PHQ-9 (Depression) and GAD-7 (Anxiety) self-assessment instruments and interactive somatic breathing guides, is intended strictly for <strong>educational screening awareness and emotional first aid</strong>. It is <strong>NOT</strong> a clinical diagnostic instrument and does not substitute for licensed psychiatric examination, medical diagnosis, psychotherapy, or inpatient care. If you are experiencing suicidal ideation, self-harm urges, or severe distress, please connect immediately with a 24/7 crisis counselor or call <strong>14416 (Tele-MANAS)</strong> or <strong>112</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
                <HeartHandshake className="w-4 h-4 text-amber-300" />
              </div>
              <span className="font-black text-base text-white tracking-tight">LUNAR HAVEN</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unified Mental Health Awareness & Emergency Helpline Directory App built for Visvesvaraya Technological University (VTU) Topic 43.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Zero-Auth • Client-Side Encryption</span>
            </div>
          </div>

          {/* Quick Emergency Helplines */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">
              24/7 Emergency Helplines
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="tel:14416" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <PhoneCall className="w-3.5 h-3.5 text-crisis-400" />
                  <strong>Tele-MANAS:</strong> 14416 (Toll-Free)
                </a>
              </li>
              <li>
                <a href="tel:18005990019" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <PhoneCall className="w-3.5 h-3.5 text-blue-400" />
                  <strong>KIRAN:</strong> 1800-599-0019
                </a>
              </li>
              <li>
                <a href="tel:08046110007" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <PhoneCall className="w-3.5 h-3.5 text-indigo-400" />
                  <strong>NIMHANS:</strong> 080-46110007
                </a>
              </li>
              <li>
                <a href="tel:9999666555" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                  <strong>Vandrevala:</strong> 9999 666 555
                </a>
              </li>
              <li>
                <a href="tel:112" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <PhoneCall className="w-3.5 h-3.5 text-red-400" />
                  <strong>Emergency:</strong> 112 (Police & Ambulance)
                </a>
              </li>
            </ul>
          </div>

          {/* Core Modules */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">
              Platform Modules
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/helplines" className="hover:text-white transition-colors">
                  Helpline Directory (100% Offline Ready)
                </Link>
              </li>
              <li>
                <Link href="/assessments" className="hover:text-white transition-colors">
                  PHQ-9 & GAD-7 Clinical Self-Screening
                </Link>
              </li>
              <li>
                <Link href="/consultation" className="hover:text-white transition-colors">
                  Connect with Doctor & Telehealth
                </Link>
              </li>
              <li>
                <Link href="/tools/breathing" className="hover:text-white transition-colors">
                  Guided Box Breathing (4-4-4-4 Cadence)
                </Link>
              </li>
              <li>
                <Link href="/tools/grounding" className="hover:text-white transition-colors">
                  5-4-3-2-1 Sensory Panic Grounding
                </Link>
              </li>
              <li>
                <Link href="/tools/journal" className="hover:text-white transition-colors">
                  AES-256 Encrypted Mood Journal
                </Link>
              </li>
              <li>
                <Link href="/education" className="hover:text-white transition-colors">
                  Myth vs Fact Awareness Hub
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Governance */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">
              Ethical Governance
            </h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              In accordance with the Indian Mental Healthcare Act (MHCA 2017). No mandatory account or PII is required. All client screenings and mood logs stay safely within your local browser storage.
            </p>
            <div className="pt-2">
              <Link
                href="/clinical-portal"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-300 font-medium transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Authorized Clinical & Staff Portal</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-8 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} VTU Topic 43: Mental Health Awareness and Helpline Directory App.</p>
          <p>Production-Grade Full-Stack Next.js, TypeScript, Tailwind CSS, Framer Motion & Prisma.</p>
        </div>
      </div>
    </footer>
  );
}
