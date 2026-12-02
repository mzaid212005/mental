"use client";

import React, { useState } from "react";
import { HelpCircle, CheckCircle2, RotateCw, Lightbulb } from "lucide-react";
import { MythBuster } from "@/types";

interface MythCardProps {
  item: MythBuster;
}

export default function MythCard({ item }: MythCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="relative w-full h-80 cursor-pointer group [perspective:1000px]"
      onClick={() => setIsFlipped(!isFlipped)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsFlipped(!isFlipped);
        }
      }}
      aria-label={`Myth vs Fact: ${item.myth}. Press to flip and reveal fact.`}
    >
      <div
        className={`relative w-full h-full rounded-3xl transition-transform duration-700 [transform-style:preserve-3d] shadow-xl border border-slate-200/80 dark:border-slate-800 ${
          isFlipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* Front Face: The Myth */}
        <div className="absolute inset-0 w-full h-full rounded-3xl p-6 bg-gradient-to-br from-blue-50/90 via-white to-amber-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 [backface-visibility:hidden] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-crisis-100 text-crisis-800 dark:bg-crisis-950 dark:text-crisis-300">
                Common Myth
              </span>
              <span className="text-xs text-slate-400 font-medium">{item.category}</span>
            </div>

            <div className="flex items-start gap-3 my-2">
              <div className="p-2 rounded-xl bg-crisis-500/10 text-crisis-600 shrink-0 mt-0.5">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                &ldquo;{item.myth}&rdquo;
              </h4>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
            <span className="flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
              Tap to Reveal Medical Reality
            </span>
            <span className="text-slate-400 text-[10px]">Flip Card ↻</span>
          </div>
        </div>

        {/* Back Face: The Fact */}
        <div className="absolute inset-0 w-full h-full rounded-3xl p-6 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/30 [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Evidence-Based Fact
              </span>
              <span className="text-[10px] text-slate-400">Clinical Consensus</span>
            </div>

            <h5 className="text-sm sm:text-base font-bold text-emerald-950 dark:text-emerald-200 leading-snug mb-2">
              {item.fact}
            </h5>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed overflow-y-auto max-h-32 pr-1">
              {item.explanation}
            </p>
          </div>

          <div className="pt-3 border-t border-emerald-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span className="flex items-center gap-1 text-brand-700 dark:text-brand-400">
              <Lightbulb className="w-3.5 h-3.5" />
              Destigmatize with facts
            </span>
            <span className="text-slate-400">Tap to flip back</span>
          </div>
        </div>
      </div>
    </div>
  );
}
