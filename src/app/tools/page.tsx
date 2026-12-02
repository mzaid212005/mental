"use client";

import React, { useState } from "react";
import BoxBreathing from "@/components/BoxBreathing";
import GroundingExercise from "@/components/GroundingExercise";
import MoodJournal from "@/components/MoodJournal";
import { Wind, Sparkles, Smile, Compass } from "lucide-react";

export default function ToolsHubPage() {
  const [activeTab, setActiveTab] = useState<"breathing" | "grounding" | "journal">("breathing");

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold mb-2">
          <Compass className="w-3.5 h-3.5" />
          <span>Module C: Interactive Coping & Self-Help Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Somatic & Emotional Regulation Tools
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Evidence-based interactive tools to down-regulate your autonomic nervous system during stress spikes and panic attacks.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setActiveTab("breathing")}
          className={`flex-1 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === "breathing"
              ? "bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-md"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Wind className="w-4 h-4 text-brand-600" />
          <span>Guided Box Breathing</span>
        </button>

        <button
          onClick={() => setActiveTab("grounding")}
          className={`flex-1 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === "grounding"
              ? "bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 shadow-md"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span>5-4-3-2-1 Grounding</span>
        </button>

        <button
          onClick={() => setActiveTab("journal")}
          className={`flex-1 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === "journal"
              ? "bg-white dark:bg-slate-700 text-amber-700 dark:text-amber-300 shadow-md"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <Smile className="w-4 h-4 text-amber-600" />
          <span>Encrypted Mood Journal</span>
        </button>
      </div>

      {/* Active Tool Content */}
      <div className="pt-2">
        {activeTab === "breathing" && <BoxBreathing />}
        {activeTab === "grounding" && <GroundingExercise />}
        {activeTab === "journal" && <MoodJournal />}
      </div>
    </div>
  );
}
