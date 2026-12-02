import React from "react";
import MoodJournal from "@/components/MoodJournal";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function JournalPage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Coping Hub</span>
        </Link>
        <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
          Private Wellness Log
        </span>
      </div>

      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Encrypted Daily Mood & Wellness Journal
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Zero-knowledge client-side storage • AES-256 encryption option
        </p>
      </div>

      <MoodJournal />
    </div>
  );
}
