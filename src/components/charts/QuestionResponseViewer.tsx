"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { PHQ9_QUESTIONS, GAD7_QUESTIONS, ASSESSMENT_OPTIONS } from "@/lib/assessment-engine";

interface QuestionResponseViewerProps {
  type: "PHQ9" | "GAD7";
  answers?: number[] | null;
  score: number;
  severity: string;
  q9Flag?: boolean;
}

export default function QuestionResponseViewer({
  type,
  answers,
  score,
  severity,
  q9Flag,
}: QuestionResponseViewerProps) {
  const questions = type === "PHQ9" ? PHQ9_QUESTIONS : GAD7_QUESTIONS;

  if (!answers || !Array.isArray(answers) || answers.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-slate-950/60 border border-white/10 text-center">
        <p className="text-xs text-slate-400">Detailed question-level input vector not available for this legacy record.</p>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h4 className="text-base font-black text-white flex items-center gap-2">
            <span>User Inputs: Question-by-Question Clinical Breakdown</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
              {type} Protocol
            </span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Exact client response selections across clinical diagnostic criteria
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Total Score:</span>
          <span className="text-base font-bold text-white font-mono">{score}</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
            score >= 15
              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
              : score >= 10
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
          }`}>
            {severity}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {questions.map((q, idx) => {
          const answerVal = answers[idx] ?? 0;
          const optionText = ASSESSMENT_OPTIONS.find((opt) => opt.score === answerVal)?.label || `Score ${answerVal}`;
          const isQ9 = type === "PHQ9" && idx === 8;
          const isCriticalQ9 = isQ9 && answerVal > 0;

          return (
            <div
              key={q.id}
              className={`p-3 sm:p-4 rounded-2xl border transition-all ${
                isCriticalQ9
                  ? "bg-red-950/40 border-red-500/60 shadow-lg shadow-red-950/50"
                  : answerVal >= 2
                  ? "bg-slate-950/80 border-amber-500/30"
                  : "bg-slate-950/60 border-white/5"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                    isCriticalQ9 ? "bg-red-600 text-white" : "bg-white/10 text-slate-300"
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <p className={`text-xs sm:text-sm font-medium ${isCriticalQ9 ? "text-red-200 font-bold" : "text-slate-200"}`}>
                      {q.text}
                    </p>
                    {isCriticalQ9 && (
                      <p className="text-[11px] text-red-400 font-bold flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>EMERGENCY CLINICAL FLAG: Patient endorsed thoughts of self-harm or suicidal ideation</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-semibold ${
                    isCriticalQ9
                      ? "bg-red-600 text-white font-black animate-pulse"
                      : answerVal === 3
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : answerVal === 2
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : answerVal === 1
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                      : "bg-slate-800 text-slate-400"
                  }`}>
                    {optionText} (+{answerVal})
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
