"use client";

import React, { useState } from "react";
import {
  Smile,
  Zap,
  Calendar,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Tag,
} from "lucide-react";

export interface MoodPoint {
  id: string;
  date: string;
  timestamp?: string;
  mood: string;
  score: number; // 1 to 5
  energyLevel: number; // 1 to 10
  notes?: string | null;
  tags?: string | null;
  doctorFeedback?: string | null;
  reviewedAt?: string | null;
}

interface MoodTrendChartProps {
  entries: MoodPoint[];
  patientId?: string;
  onFeedbackSaved?: () => void;
}

const MOOD_CONFIG: Record<
  string,
  { emoji: string; label: string; badgeClass: string; barColor: string }
> = {
  great: {
    emoji: "😄",
    label: "Great",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    barColor: "from-emerald-500 to-teal-400",
  },
  good: {
    emoji: "🙂",
    label: "Good",
    badgeClass: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    barColor: "from-cyan-500 to-blue-400",
  },
  neutral: {
    emoji: "😐",
    label: "Neutral",
    badgeClass: "bg-slate-700/40 text-slate-300 border-slate-600/40",
    barColor: "from-slate-500 to-slate-400",
  },
  low: {
    emoji: "😔",
    label: "Low",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    barColor: "from-amber-500 to-yellow-400",
  },
  distressed: {
    emoji: "😫",
    label: "Distressed",
    badgeClass: "bg-rose-500/20 text-rose-300 border-rose-500/40",
    barColor: "from-rose-600 to-red-500",
  },
};

export default function MoodTrendChart({
  entries,
  patientId,
  onFeedbackSaved,
}: MoodTrendChartProps) {
  const [feedbackEditingId, setFeedbackEditingId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string>("");
  const [submittingFeedback, setSubmittingFeedback] = useState<boolean>(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  if (!entries || entries.length === 0) {
    return (
      <div className="p-8 rounded-3xl bg-slate-900/90 border border-white/10 text-center space-y-2">
        <Smile className="w-8 h-8 text-slate-500 mx-auto opacity-40" />
        <h4 className="text-sm font-bold text-white">No Mood Journals Logged Yet</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          When this patient checks in using their daily wellness journal, their longitudinal mood trajectory, energy ratings, and reflection notes will appear here for doctor monitoring.
        </p>
      </div>
    );
  }

  // Analytics summary for doctor
  const total = entries.length;
  const distressedCount = entries.filter(
    (e) => e.mood === "distressed" || e.score <= 1
  ).length;
  const positiveCount = entries.filter(
    (e) => e.mood === "great" || e.mood === "good"
  ).length;
  const avgScore = (
    entries.reduce((acc, curr) => acc + curr.score, 0) / total
  ).toFixed(1);
  const avgEnergy = (
    entries.reduce((acc, curr) => acc + curr.energyLevel, 0) / total
  ).toFixed(1);

  const handleStartFeedback = (entry: MoodPoint) => {
    setFeedbackEditingId(entry.id);
    setFeedbackText(entry.doctorFeedback || "");
    setFeedbackSuccess(null);
  };

  const handleSaveFeedback = async (entryId: string) => {
    if (!patientId || !feedbackText.trim()) return;

    setSubmittingFeedback(true);
    try {
      const res = await fetch(
        `/api/doctor/patients/${patientId}/journals/${entryId}/feedback`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ feedback: feedbackText }),
        }
      );

      if (res.ok) {
        setFeedbackSuccess(entryId);
        setFeedbackEditingId(null);
        if (onFeedbackSaved) {
          onFeedbackSaved();
        }
        setTimeout(() => setFeedbackSuccess(null), 3500);
      }
    } catch (err) {
      console.error("Failed to save doctor feedback:", err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-6">
      {/* Header with clinical statistics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold uppercase tracking-wider mb-1">
            <Smile className="w-3.5 h-3.5" />
            <span>Doctor Clinical Monitoring</span>
          </div>
          <h4 className="text-lg font-black text-white">
            Longitudinal Mood & Wellness Journal Log
          </h4>
          <p className="text-xs text-slate-400">
            Real-time patient emotional check-ins, energy telemetry, and clinical feedback
          </p>
        </div>

        {/* Quick telemetry badges */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs">
            <span className="text-slate-400">Avg Mood: </span>
            <strong className="text-amber-300 font-mono">{avgScore} / 5</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs">
            <span className="text-slate-400">Avg Energy: </span>
            <strong className="text-cyan-300 font-mono">{avgEnergy} / 10</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs">
            <span className="text-slate-400">Distressed: </span>
            <strong
              className={`font-mono ${
                distressedCount > 0 ? "text-rose-400 font-black" : "text-emerald-400"
              }`}
            >
              {distressedCount} ({Math.round((distressedCount / total) * 100)}%)
            </strong>
          </div>
        </div>
      </div>

      {/* Journal entries cards */}
      <div className="space-y-4">
        {entries.map((entry) => {
          const cfg = MOOD_CONFIG[entry.mood.toLowerCase()] || MOOD_CONFIG.neutral;
          const isDistressed =
            entry.mood.toLowerCase() === "distressed" || entry.score <= 1;

          return (
            <div
              key={entry.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                isDistressed
                  ? "bg-rose-950/20 border-rose-500/50 shadow-lg shadow-rose-950/30 ring-1 ring-rose-500/20"
                  : "bg-slate-950/60 border-white/10 hover:border-white/20"
              }`}
            >
              {/* Entry header */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl sm:text-3xl p-1.5 rounded-xl bg-white/5 border border-white/10">
                    {cfg.emoji}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">
                        {cfg.label}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.badgeClass}`}
                      >
                        Score: {entry.score} / 5
                      </span>
                      {isDistressed && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Clinical Alert: Distressed
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                      <Calendar className="w-3 h-3 text-blue-400" />
                      <span>{entry.date}</span>
                      {entry.timestamp && (
                        <>
                          <span>•</span>
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>
                            {new Date(entry.timestamp).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Energy telemetry */}
                <div className="w-36 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Zap className="w-3 h-3 text-amber-400" /> Energy
                    </span>
                    <span className="font-mono font-bold text-white">
                      {entry.energyLevel}/10
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${cfg.barColor}`}
                      style={{ width: `${(entry.energyLevel / 10) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Patient reflection note */}
              {entry.notes && (
                <div className="mb-3 p-3.5 rounded-xl bg-slate-900/80 border border-white/5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-blue-400" />
                    Patient Personal Reflection:
                  </span>
                  <p className="text-xs sm:text-sm text-slate-200 italic leading-relaxed whitespace-pre-wrap">
                    &ldquo;{entry.notes}&rdquo;
                  </p>
                </div>
              )}

              {/* Context tags */}
              {entry.tags && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {entry.tags.split(",").map((t, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-semibold bg-white/5 border border-white/10 text-slate-300"
                    >
                      <Tag className="w-2.5 h-2.5 text-amber-400" />
                      <span>{t.trim()}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Doctor feedback display or form */}
              <div className="pt-3 border-t border-white/10">
                {entry.doctorFeedback && feedbackEditingId !== entry.id ? (
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Doctor Clinical Feedback Recorded</span>
                      </span>
                      {patientId && (
                        <button
                          onClick={() => handleStartFeedback(entry)}
                          className="text-[11px] font-semibold text-emerald-300 hover:text-white underline"
                        >
                          Edit Feedback
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-emerald-100 font-medium leading-relaxed">
                      {entry.doctorFeedback}
                    </p>
                    {entry.reviewedAt && (
                      <span className="text-[10px] text-emerald-400/80 font-mono block">
                        Reviewed on {new Date(entry.reviewedAt).toLocaleDateString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    )}
                  </div>
                ) : feedbackEditingId === entry.id ? (
                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-900 border border-blue-500/40">
                    <label className="text-xs font-bold text-blue-300 block">
                      Provide Clinical Observation / Guidance to Patient:
                    </label>
                    <textarea
                      rows={3}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="e.g. Notice anxiety spikes coinciding with exam prep. Recommend 4-4-4-4 box breathing before sleep. Continue daily check-in."
                      className="w-full p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setFeedbackEditingId(null)}
                        className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={submittingFeedback || !feedbackText.trim()}
                        onClick={() => handleSaveFeedback(entry.id)}
                        className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50"
                      >
                        {submittingFeedback ? "Saving..." : "Save Guidance for Patient"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 italic">
                      No clinical feedback added yet for this check-in.
                    </span>
                    {patientId && (
                      <button
                        onClick={() => handleStartFeedback(entry)}
                        className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-blue-400 hover:text-blue-300 border border-blue-500/30 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>Add Clinical Guidance</span>
                      </button>
                    )}
                  </div>
                )}

                {feedbackSuccess === entry.id && (
                  <div className="mt-2 text-xs text-emerald-400 font-semibold flex items-center gap-1.5 animate-fade-in">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Feedback saved and synced with patient record.</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
