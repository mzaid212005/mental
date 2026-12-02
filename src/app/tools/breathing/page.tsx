import React from "react";
import BoxBreathing from "@/components/BoxBreathing";
import Link from "next/link";
import { ArrowLeft, Wind } from "lucide-react";

export default function BreathingPage() {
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
        <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
          Somatic Reset
        </span>
      </div>

      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Guided Box Breathing (4-4-4-4)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Inhale 4s • Hold 4s • Exhale 4s • Hold 4s
        </p>
      </div>

      <BoxBreathing />
    </div>
  );
}
