"use client";

import React, { useState } from "react";
import { PhoneCall, ShieldCheck, Clock, Globe, Copy, Check, MapPin, Languages } from "lucide-react";
import { Helpline } from "@/types";

interface HelplineCardProps {
  helpline: Helpline;
}

export default function HelplineCard({ helpline }: HelplineCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyNumber = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(helpline.phoneNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case "CRISIS":
        return "bg-crisis-100 text-crisis-800 dark:bg-crisis-950 dark:text-crisis-300 border-crisis-200";
      case "DEPRESSION":
        return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200";
      case "STUDENT_YOUTH":
        return "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300 border-brand-200";
      case "SUBSTANCE_ABUSE":
        return "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200";
    }
  };

  return (
    <div className="relative p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between hover:shadow-xl transition-all duration-200 group">
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${getCategoryBadgeClass(
                helpline.category
              )}`}
            >
              {helpline.category.replace("_", " ")}
            </span>

            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {helpline.scope}
            </span>

            {helpline.tollFree && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                TOLL-FREE
              </span>
            )}
          </div>

          {helpline.is24x7 && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              24/7 Live
            </span>
          )}
        </div>

        {/* Title & Verification */}
        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          {helpline.name}
        </h3>

        {helpline.verificationBody && (
          <div className="flex items-center gap-1.5 text-xs text-brand-700 dark:text-brand-400 mt-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="line-clamp-1">{helpline.verificationBody}</span>
          </div>
        )}

        {/* Description */}
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed line-clamp-3">
          {helpline.description}
        </p>

        {/* Metadata Details */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>{helpline.operatingHours}</span>
          </div>

          <div className="flex items-start gap-2">
            <Languages className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
            <span className="line-clamp-2">{helpline.languages}</span>
          </div>

          {helpline.address && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="line-clamp-1">{helpline.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
        <a
          href={`tel:${helpline.phoneNumber.replace(/[^0-9+]/g, "")}`}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold text-sm shadow-md shadow-brand-600/25 transition-all transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-brand-200"
          aria-label={`Call ${helpline.name} at ${helpline.phoneNumber}`}
        >
          <PhoneCall className="w-4 h-4 shrink-0" />
          <span>Call {helpline.phoneNumber}</span>
        </a>

        <button
          type="button"
          onClick={handleCopyNumber}
          title="Copy phone number to clipboard"
          aria-label="Copy phone number"
          className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
        </button>

        {helpline.website && (
          <a
            href={helpline.website}
            target="_blank"
            rel="noopener noreferrer"
            title="Visit official website"
            aria-label={`Visit official website of ${helpline.name}`}
            className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <Globe className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
}
