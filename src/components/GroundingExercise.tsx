"use client";

import React, { useState } from "react";
import { Eye, Hand, Ear, Sparkles, Smile, CheckCircle, RotateCcw, ArrowRight, ArrowLeft } from "lucide-react";

interface StepDetail {
  number: number;
  sense: string;
  icon: any;
  title: string;
  prompt: string;
  placeholderExamples: string[];
  affirmation: string;
  badgeColor: string;
}

const STEPS: StepDetail[] = [
  {
    number: 5,
    sense: "Sight",
    icon: Eye,
    title: "5 Things You Can SEE",
    prompt: "Look around your space right now. Notice 5 distinct visual objects, textures, or shadows.",
    placeholderExamples: [
      "A pattern or grain on the desk",
      "A blue book spine or pen",
      "Light reflection on a window",
      "A shadow in the corner",
      "The texture of your keyboard",
    ],
    affirmation: "Your eyes anchor you to the reality of this present, safe moment.",
    badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  },
  {
    number: 4,
    sense: "Touch",
    icon: Hand,
    title: "4 Things You Can TOUCH / FEEL",
    prompt: "Tune into physical contact sensations. What is your body touching right now?",
    placeholderExamples: [
      "The firm floor beneath your soles",
      "The fabric of your shirt or jeans",
      "Cool air passing over your arms",
      "The smooth surface of a phone or table",
    ],
    affirmation: "You are grounded, supported by gravity and your environment.",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    number: 3,
    sense: "Hearing",
    icon: Ear,
    title: "3 Things You Can HEAR",
    prompt: "Listen closely past your immediate thoughts. What sounds are present in your surroundings?",
    placeholderExamples: [
      "The low hum of a laptop fan or AC",
      "Distant traffic or footsteps in the hallway",
      "The gentle rhythm of your own breath",
    ],
    affirmation: "Listening softly calms the amygdala's alarm response.",
    badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  {
    number: 2,
    sense: "Smell",
    icon: Sparkles,
    title: "2 Things You Can SMELL",
    prompt: "Inhale gently. What scents, or absence of scent, can you identify?",
    placeholderExamples: [
      "Fresh morning air or petrichor",
      "Scent of tea, soap, or clean laundry",
    ],
    affirmation: "Your olfactory senses stimulate calm neurological pathways.",
    badgeColor: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  },
  {
    number: 1,
    sense: "Taste",
    icon: Smile,
    title: "1 Thing You Can TASTE",
    prompt: "Notice the lingering taste in your mouth, take a small sip of water, or savor a mindful swallow.",
    placeholderExamples: [
      "A cool sip of fresh water or mint",
    ],
    affirmation: "You have completed the cycle. Your mind and body are returning to safety.",
    badgeColor: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  },
];

export default function GroundingExercise() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [isCompleted, setIsCompleted] = useState(false);

  const step = STEPS[currentStepIndex];
  const StepIcon = step.icon;

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setCheckedItems({});
    setIsCompleted(false);
  };

  return (
    <div className="w-full max-w-xl mx-auto p-6 md:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-200/80 dark:border-slate-800">
      {/* Header & Step Indicator */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Somatic Panic De-escalation
          </span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            5-4-3-2-1 Sensory Grounding
          </h3>
        </div>
        <button
          onClick={handleReset}
          title="Restart Grounding"
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Track */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mb-6 overflow-hidden">
        <div
          className="bg-brand-600 h-full rounded-full transition-all duration-300"
          style={{ width: `${((currentStepIndex + (isCompleted ? 1 : 0)) / STEPS.length) * 100}%` }}
        />
      </div>

      {!isCompleted ? (
        <div className="space-y-6">
          {/* Active Step Card */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-4">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${step.badgeColor}`}>
                <StepIcon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Step {currentStepIndex + 1} of 5
                </span>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h4>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {step.prompt}
            </p>

            {/* Checklist Items */}
            <div className="space-y-2.5 pt-2">
              {step.placeholderExamples.map((item, idx) => {
                const itemId = `s${step.number}-i${idx}`;
                const isChecked = !!checkedItems[itemId];
                return (
                  <button
                    key={itemId}
                    onClick={() => toggleCheck(itemId)}
                    type="button"
                    className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 text-xs sm:text-sm transition-all duration-200 ${
                      isChecked
                        ? "bg-brand-50/80 dark:bg-brand-950/40 border-brand-300 text-brand-900 dark:text-brand-200 shadow-sm"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                        isChecked
                          ? "bg-brand-600 border-brand-600 text-white"
                          : "border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {isChecked && <CheckCircle className="w-3.5 h-3.5" />}
                    </div>
                    <span className={isChecked ? "line-through opacity-80" : ""}>{item}</span>
                  </button>
                );
              })}
            </div>

            {/* Calming Affirmation */}
            <div className="p-3 bg-brand-50 dark:bg-brand-950/40 border border-brand-200/50 dark:border-brand-800/40 rounded-xl text-xs text-brand-800 dark:text-brand-300 italic">
              &quot;{step.affirmation}&quot;
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handlePrev}
              disabled={currentStepIndex === 0}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-medium text-xs sm:text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/25 transition-all"
            >
              <span>{currentStepIndex === STEPS.length - 1 ? "Complete Grounding" : "Next Sense"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Completion State */
        <div className="text-center py-8 space-y-4 animate-fade-in">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white">
            You are Here. You are Safe.
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            By engaging your five physical senses, you have guided your nervous system out of acute panic alarm and back into regulatory balance. Take a deep, gentle breath.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
            >
              Repeat Exercise
            </button>
            <a
              href="/tools/breathing"
              className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
            >
              Follow with Box Breathing
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
