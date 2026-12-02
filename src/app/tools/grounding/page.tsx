import React from "react";
import GroundingExercise from "@/components/GroundingExercise";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function GroundingPage() {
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
        <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">
          Panic De-escalation
        </span>
      </div>

      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          5-4-3-2-1 Sensory Grounding
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Engage all 5 senses to interrupt panic attacks and acute anxiety
        </p>
      </div>

      <GroundingExercise />
    </div>
  );
}
