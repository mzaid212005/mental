"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  PhoneCall,
  Sparkles,
  ArrowRight,
  Info,
  HeartHandshake,
  Video,
} from "lucide-react";
import {
  PHQ9_QUESTIONS,
  GAD7_QUESTIONS,
  ASSESSMENT_OPTIONS,
  calculatePHQ9Score,
  calculateGAD7Score,
} from "@/lib/assessment-engine";
import { AssessmentResult, AssessmentType } from "@/types";
import CrisisModal from "@/components/CrisisModal";
import Link from "next/link";

export default function AssessmentsPage() {
  const [activeType, setActiveType] = useState<AssessmentType>("PHQ9");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [crisisModalOpen, setCrisisModalOpen] = useState<boolean>(false);
  const [crisisReason, setCrisisReason] = useState<string>("");

  const questions = activeType === "PHQ9" ? PHQ9_QUESTIONS : GAD7_QUESTIONS;

  const handleSelectOption = (questionId: number, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleSwitchType = (type: AssessmentType) => {
    setActiveType(type);
    setAnswers({});
    setResult(null);
  };

  const handleReset = () => {
    setAnswers({});
    setResult(null);
    setCrisisModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check if all questions are answered
    const unansweredCount = questions.filter((q) => answers[q.id] === undefined).length;
    if (unansweredCount > 0) {
      alert(`Please answer all questions before submitting. (${unansweredCount} remaining)`);
      return;
    }

    let calculated: AssessmentResult;
    if (activeType === "PHQ9") {
      calculated = calculatePHQ9Score(answers);
    } else {
      calculated = calculateGAD7Score(answers);
    }

    setResult(calculated);

    // Crisis Interceptor Trigger
    if (calculated.isCrisis) {
      if (calculated.q9Triggered) {
        setCrisisReason(
          "Urgent: You flagged experiencing thoughts of self-harm or hurting yourself. Your life and well-being are paramount, and immediate compassionate support is available right now."
        );
      } else {
        setCrisisReason(
          `Your ${calculated.title} score reflects severe psychological distress (${calculated.totalScore}/${calculated.maxScore}). Immediate clinical support is strongly recommended.`
        );
      }
      setCrisisModalOpen(true);
    }

    // Scroll smoothly to results
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Crisis Intervention Modal */}
      <CrisisModal
        isOpen={crisisModalOpen}
        reason={crisisReason}
        onAcknowledge={() => setCrisisModalOpen(false)}
      />

      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold mb-2">
          <Activity className="w-3.5 h-3.5" />
          <span>Module B: Clinical Screening & Risk Escalation</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Standard Clinical Self-Assessments
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Validated clinical questionnaires used worldwide by psychiatrists and university mental health centers.
        </p>
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed space-y-1">
          <p className="font-bold">Notice & Clinical Disclaimer:</p>
          <p>
            These screening tools (PHQ-9 and GAD-7) are designed strictly for <strong>educational screening awareness</strong> and are not formal diagnostic tests. Only a licensed physician, clinical psychologist, or psychiatrist can provide a clinical diagnosis. If you are experiencing suicidal thoughts, self-harm impulses, or a psychiatric crisis, immediate help is available at <strong>14416 (Tele-MANAS)</strong> or <strong>112</strong>.
          </p>
        </div>
      </div>

      {/* Assessment Selector Tabs */}
      <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => handleSwitchType("PHQ9")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
            activeType === "PHQ9"
              ? "bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-md"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <span>PHQ-9 Depression Screener</span>
          <span className="block text-[11px] font-normal opacity-75 mt-0.5">
            9 Questions • 0 to 27 scale
          </span>
        </button>

        <button
          onClick={() => handleSwitchType("GAD7")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
            activeType === "GAD7"
              ? "bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-md"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          <span>GAD-7 Anxiety Screener</span>
          <span className="block text-[11px] font-normal opacity-75 mt-0.5">
            7 Questions • 0 to 21 scale
          </span>
        </button>
      </div>

      {/* Main Questionnaire Form */}
      {!result ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {activeType === "PHQ9"
                  ? "Patient Health Questionnaire (PHQ-9)"
                  : "Generalized Anxiety Disorder (GAD-7)"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Over the <strong>last 2 weeks</strong>, how often have you been bothered by any of the following problems?
              </p>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
              {questions.map((q, idx) => {
                const isQ9 = activeType === "PHQ9" && q.id === 9;
                const selectedVal = answers[q.id];

                return (
                  <div
                    key={q.id}
                    className={`p-5 rounded-2xl border transition-all duration-200 ${
                      isQ9
                        ? "bg-rose-50/50 dark:bg-rose-950/20 border-crisis-300 dark:border-crisis-800"
                        : selectedVal !== undefined
                        ? "bg-slate-50/60 dark:bg-slate-800/40 border-brand-200 dark:border-brand-900"
                        : "bg-white dark:bg-slate-800/20 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {q.text}
                        </h3>
                        {q.detail && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {q.detail}
                          </p>
                        )}
                        {isQ9 && (
                          <span className="inline-block mt-1 text-[11px] font-bold text-crisis-600 dark:text-crisis-400">
                            Critical safety screening question
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Radio Options Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                      {ASSESSMENT_OPTIONS.map((opt) => {
                        const isChecked = selectedVal === opt.score;
                        return (
                          <button
                            key={opt.score}
                            type="button"
                            onClick={() => handleSelectOption(q.id, opt.score)}
                            className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                              isChecked
                                ? "bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-600/20"
                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                            }`}
                          >
                            <span className="block text-sm font-extrabold mb-0.5">
                              {opt.score}
                            </span>
                            <span className="text-[11px] opacity-90">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Submit Action */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Answered: {Object.keys(answers).length} of {questions.length} questions
              </span>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  className="flex-1 sm:flex-none px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-600/30 transition-all transform hover:-translate-y-0.5"
                >
                  Evaluate Screening Score
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        /* Results View */
        <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Evaluation Results
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {result.title}
              </h2>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Screener</span>
            </button>
          </div>

          {/* Score Badge Card */}
          <div className={`p-6 rounded-2xl border ${result.colorClass} space-y-3`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                  Calculated Severity Tier
                </span>
                <h3 className="text-2xl sm:text-3xl font-black mt-0.5">
                  {result.severityTier} ({result.totalScore} / {result.maxScore})
                </h3>
              </div>
              <div className="w-16 h-16 rounded-full bg-white/50 dark:bg-black/20 flex flex-col items-center justify-center font-black text-xl">
                <span>{result.totalScore}</span>
                <span className="text-[10px] font-medium opacity-70 -mt-1">pts</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed font-medium">
              {result.interpretation}
            </p>
          </div>

          {/* Clinical Action Plan */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Recommended Clinical Action Steps
            </h4>
            <div className="space-y-2">
              {result.recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Connect with Doctor / Counselor CTA Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-blue-900/60 to-indigo-900/60 border border-blue-500/40 text-white space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 text-[11px] font-bold">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  <span>Clinical Consultation Available</span>
                </div>
                <h4 className="text-base sm:text-lg font-black text-white">
                  Would you like a clinical counselor to review these results?
                </h4>
                <p className="text-xs text-blue-100/90 leading-relaxed max-w-xl">
                  Connect anonymously with our verified hospital psychiatrists and psychologists. Your screening score ({result.totalScore} pts - {result.severityTier}) will be safely attached to your intake request.
                </p>
              </div>

              <Link
                href={`/consultation?type=${activeType}&score=${result.totalScore}&severity=${encodeURIComponent(result.severityTier)}&q9=${result.q9Triggered}`}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 shrink-0 transition-all transform hover:-translate-y-0.5"
              >
                <Video className="w-4 h-4" />
                <span>Connect with Doctor</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Direct Emergency Links */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href="/helplines"
              className="flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-700 dark:text-brand-400 hover:underline"
            >
              <span>View Helplines Matching Your Screening Tier</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="tel:14416"
              className="px-6 py-2.5 rounded-xl bg-crisis-600 hover:bg-crisis-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-crisis-600/30"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Tele-MANAS (14416)</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
