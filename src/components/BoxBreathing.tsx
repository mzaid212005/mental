"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Wind } from "lucide-react";

type BreathingPhase = "Inhale" | "Hold In" | "Exhale" | "Hold Out";

interface BreathingPattern {
  name: string;
  description: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
}

const PATTERNS: Record<string, BreathingPattern> = {
  box: {
    name: "Box Breathing (4-4-4-4)",
    description: "Somatic military standard for acute stress de-escalation and vagal nerve tone.",
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
  },
  relax: {
    name: "4-7-8 Relaxation",
    description: "Promotes deep parasympathetic nervous system dominance for sleep and panic relief.",
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
  },
  calm: {
    name: "Coherence Breathing (5-5)",
    description: "Syncs cardiac rhythm with breathing rate (6 breaths/min) for deep equilibrium.",
    inhale: 5,
    holdIn: 0,
    exhale: 5,
    holdOut: 0,
  },
};

export default function BoxBreathing() {
  const [selectedPatternKey, setSelectedPatternKey] = useState<string>("box");
  const pattern = PATTERNS[selectedPatternKey];

  const [isActive, setIsActive] = useState<boolean>(false);
  const [phase, setPhase] = useState<BreathingPhase>("Inhale");
  const [countdown, setCountdown] = useState<number>(pattern.inhale);
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Play a soft, calming synthetic sine tone
  const playCalmTone = (freq: number) => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.3);
    } catch {
      // Audio not permitted or supported
    }
  };

  // Main timing loop
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive) {
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev > 1) {
            return prev - 1;
          }

          // Transition to next phase
          if (phase === "Inhale") {
            if (pattern.holdIn > 0) {
              setPhase("Hold In");
              playCalmTone(392); // G4 note
              return pattern.holdIn;
            } else {
              setPhase("Exhale");
              playCalmTone(330); // E4 note
              return pattern.exhale;
            }
          } else if (phase === "Hold In") {
            setPhase("Exhale");
            playCalmTone(330); // E4 note
            return pattern.exhale;
          } else if (phase === "Exhale") {
            if (pattern.holdOut > 0) {
              setPhase("Hold Out");
              playCalmTone(261); // C4 note
              return pattern.holdOut;
            } else {
              setPhase("Inhale");
              setCompletedCycles((c) => c + 1);
              playCalmTone(440); // A4 note
              return pattern.inhale;
            }
          } else {
            // Hold Out -> Inhale
            setPhase("Inhale");
            setCompletedCycles((c) => c + 1);
            playCalmTone(440); // A4 note
            return pattern.inhale;
          }
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, phase, pattern, soundEnabled]);

  const handleToggle = () => {
    if (!isActive) {
      setIsActive(true);
      playCalmTone(440);
    } else {
      setIsActive(false);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setPhase("Inhale");
    setCountdown(pattern.inhale);
    setCompletedCycles(0);
  };

  const handlePatternChange = (key: string) => {
    setSelectedPatternKey(key);
    setIsActive(false);
    setPhase("Inhale");
    setCountdown(PATTERNS[key].inhale);
  };

  // Determine circle scale and background styling based on phase
  const getPhaseStyles = () => {
    switch (phase) {
      case "Inhale":
        return {
          scale: 1.25,
          color: "bg-brand-500/20 border-brand-500 text-brand-700 dark:text-brand-300",
          glow: "rgba(20, 184, 166, 0.4)",
          instruction: "Breathe in deeply through your nose...",
        };
      case "Hold In":
        return {
          scale: 1.25,
          color: "bg-calm-500/20 border-calm-500 text-calm-700 dark:text-calm-300",
          glow: "rgba(139, 92, 246, 0.4)",
          instruction: "Gently hold your breath. Soften your shoulders...",
        };
      case "Exhale":
        return {
          scale: 0.85,
          color: "bg-sky-500/20 border-sky-500 text-sky-700 dark:text-sky-300",
          glow: "rgba(14, 165, 233, 0.4)",
          instruction: "Exhale slowly and smoothly through your mouth...",
        };
      case "Hold Out":
        return {
          scale: 0.85,
          color: "bg-slate-500/20 border-slate-500 text-slate-700 dark:text-slate-300",
          glow: "rgba(100, 116, 139, 0.3)",
          instruction: "Rest empty. Notice the quiet stillness...",
        };
    }
  };

  const styles = getPhaseStyles();

  return (
    <div className="w-full max-w-xl mx-auto p-6 md:p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-200/80 dark:border-slate-800 flex flex-col items-center">
      {/* Pattern Selector Tabs */}
      <div className="w-full flex p-1 mb-6 bg-slate-100 dark:bg-slate-800 rounded-2xl">
        {Object.entries(PATTERNS).map(([key, item]) => (
          <button
            key={key}
            onClick={() => handlePatternChange(key)}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
              selectedPatternKey === key
                ? "bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            {item.name.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
          <Wind className="w-5 h-5 text-brand-600" />
          {pattern.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          {pattern.description}
        </p>
      </div>

      {/* Main Breathing Visualizer Canvas */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-4">
        {/* Outer Pulsing Aura */}
        <motion.div
          animate={{
            scale: isActive ? styles.scale * 1.15 : 1,
            opacity: isActive ? 0.6 : 0.2,
          }}
          transition={{
            duration:
              phase === "Inhale"
                ? pattern.inhale
                : phase === "Exhale"
                ? pattern.exhale
                : 0.5,
            ease: "easeInOut",
          }}
          style={{ backgroundColor: styles.glow }}
          className="absolute inset-0 rounded-full blur-2xl pointer-events-none"
        />

        {/* Outer Guide Ring */}
        <div className="absolute inset-2 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 opacity-40 pointer-events-none" />

        {/* Animated Inner Breathing Sphere */}
        <motion.div
          animate={{
            scale: isActive ? styles.scale : 1,
          }}
          transition={{
            duration:
              phase === "Inhale"
                ? pattern.inhale
                : phase === "Exhale"
                ? pattern.exhale
                : 0.5,
            ease: "easeInOut",
          }}
          className={`w-44 h-44 sm:w-48 sm:h-48 rounded-full border-4 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md transition-colors duration-700 ${styles.color}`}
        >
          <span className="text-xs font-bold uppercase tracking-widest opacity-80">
            {isActive ? phase : "Ready"}
          </span>

          <span className="text-5xl font-black tracking-tighter my-1">
            {isActive ? countdown : pattern.inhale}
          </span>

          <span className="text-[11px] font-medium opacity-75">
            {isActive ? "seconds" : "4-4-4-4 Box"}
          </span>
        </motion.div>
      </div>

      {/* Phase Guidance Instruction */}
      <div className="h-10 flex items-center justify-center text-center px-4 my-2">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 animate-fade-in">
          {isActive ? styles.instruction : "Click 'Start Exercise' to begin guided box breathing."}
        </p>
      </div>

      {/* Cycle Counter */}
      <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 my-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
          <span>Completed Cycles: <strong className="text-slate-900 dark:text-white">{completedCycles}</strong></span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3 mt-4">
        <button
          onClick={handleToggle}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 ${
            isActive
              ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25"
              : "bg-brand-600 hover:bg-brand-700 text-white shadow-brand-600/30"
          }`}
        >
          {isActive ? (
            <>
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Start Exercise</span>
            </>
          )}
        </button>

        <button
          onClick={handleReset}
          title="Reset timer"
          className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          title={soundEnabled ? "Mute audio cues" : "Enable calming audio tones"}
          className={`p-3 rounded-2xl transition-colors ${
            soundEnabled
              ? "bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300"
              : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500"
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
