"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PhoneCall, ShieldAlert, Heart, CheckCircle2, LifeBuoy, AlertTriangle, Video } from "lucide-react";

interface CrisisModalProps {
  isOpen: boolean;
  onAcknowledge?: () => void;
  reason?: string;
}

export default function CrisisModal({
  isOpen,
  onAcknowledge,
  reason = "Your responses indicate high psychological distress or thoughts of self-harm. Immediate support is available.",
}: CrisisModalProps) {
  const [acknowledged, setAcknowledged] = useState(false);

  if (!isOpen) return null;

  const emergencyContacts = [
    {
      name: "Tele-MANAS (Govt of India)",
      number: "14416",
      altNumber: "1800-891-4416",
      desc: "24/7 Toll-Free National Psychiatric & Psychological Support",
      badge: "24/7 Toll-Free",
      color: "bg-crisis-600 hover:bg-crisis-700 text-white",
    },
    {
      name: "KIRAN Helpline",
      number: "1800-599-0019",
      altNumber: null,
      desc: "24/7 Free Mental Health Rehabilitation & Crisis Helpline",
      badge: "24/7 Govt",
      color: "bg-brand-700 hover:bg-brand-800 text-white",
    },
    {
      name: "NIMHANS Psychosocial Helpline",
      number: "080-46110007",
      altNumber: null,
      desc: "Premier Institute for Student Stress & Psychological Crisis (Bengaluru)",
      badge: "Karnataka / National",
      color: "bg-slate-800 hover:bg-slate-900 text-white",
    },
    {
      name: "National Emergency Helpline",
      number: "112",
      altNumber: null,
      desc: "Immediate Medical & Police Emergency Response",
      badge: "Immediate Dispatch",
      color: "bg-red-700 hover:bg-red-800 text-white",
    },
  ];

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="crisis-modal-title"
      aria-describedby="crisis-modal-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-crisis-500 overflow-hidden">
        {/* Header Alert Strip */}
        <div className="bg-crisis-600 text-white px-6 py-4 flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-full">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 id="crisis-modal-title" className="text-xl font-bold tracking-tight">
              Urgent Safety & Crisis Support
            </h2>
            <p className="text-crisis-100 text-xs sm:text-sm">
              You are not alone. Free, confidential support is ready for you right now.
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Reason Alert */}
          <div className="p-4 rounded-xl bg-crisis-50 dark:bg-crisis-950/40 border border-crisis-200 dark:border-crisis-800 text-crisis-900 dark:text-crisis-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-crisis-600 dark:text-crisis-400 shrink-0 mt-0.5" />
            <p id="crisis-modal-desc" className="text-sm font-medium leading-relaxed">
              {reason}
            </p>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300">
            Please tap any number below to connect directly with a compassionate counselor. These services are free, confidential, and staffed 24 hours a day by trained professionals who understand what you are going through.
          </p>

          {/* Emergency Helpline Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {emergencyContacts.map((contact) => (
              <a
                key={contact.name}
                href={`tel:${contact.number}`}
                className={`flex flex-col p-4 rounded-xl shadow-md transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-crisis-300 ${contact.color}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-sm line-clamp-1">{contact.name}</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/25">
                    {contact.badge}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xl font-extrabold my-1">
                  <PhoneCall className="w-5 h-5 shrink-0" />
                  <span>{contact.number}</span>
                </div>
                <p className="text-[11px] opacity-90 leading-tight mt-1 line-clamp-2">
                  {contact.desc}
                </p>
              </a>
            ))}
          </div>

          {/* Direct Emergency Doctor / Counselor Triage */}
          <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-500/40 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Video className="w-5 h-5 text-blue-400 shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-white block">Prefer a Confidential Online Clinical Session?</span>
                <span className="text-slate-300">Request priority crisis triage with our on-duty clinical staff.</span>
              </div>
            </div>
            <Link
              href="/consultation?urgency=CRISIS"
              onClick={() => onAcknowledge && onAcknowledge()}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shrink-0 transition-colors"
            >
              <span>Request Clinician Triage</span>
            </Link>
          </div>

          {/* Grounding Anchor Steps */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-sm">
              <Heart className="w-4 h-4 text-brand-600" />
              <span>While waiting for help or gathering your thoughts:</span>
            </div>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Place both feet firmly on the ground and take one slow, long breath out.</li>
              <li>Stay in a safe space and reach out to a friend, roommate, or family member.</li>
              <li>Remember that emotional pain peaks like a wave — this acute intensity will pass.</li>
            </ul>
          </div>

          {/* Safety Checkbox / Acknowledgement */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="w-4 h-4 text-crisis-600 rounded border-slate-300 focus:ring-crisis-500"
              />
              <span>I understand help is available and I am in a safe space right now.</span>
            </label>

            {onAcknowledge && (
              <button
                type="button"
                disabled={!acknowledged}
                onClick={onAcknowledge}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-medium text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Continue to Assessment Results
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
