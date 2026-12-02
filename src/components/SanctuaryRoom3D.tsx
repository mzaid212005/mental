"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wind,
  Smile,
  BookOpen,
  Activity,
  Sparkles,
  PhoneCall,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Moon,
  X,
  CloudRain,
  Eye,
  Sun,
  Flame,
  Flower2,
} from "lucide-react";
import BoxBreathing from "./BoxBreathing";
import GroundingExercise from "./GroundingExercise";
import MoodJournal from "./MoodJournal";
import Link from "next/link";
import { FALLBACK_HELPLINES } from "@/lib/initial-helplines";
import HelplineCard from "./HelplineCard";

type ActiveStation =
  | null
  | "breathing"
  | "journal"
  | "education"
  | "assessment"
  | "grounding"
  | "helplines";

export default function SanctuaryRoom3D() {
  const [activeStation, setActiveStation] = useState<ActiveStation>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const [ambientSound, setAmbientSound] = useState<"off" | "crickets" | "waves">("off");
  const [is3DParallax, setIs3DParallax] = useState<boolean>(true);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [moonGlow, setMoonGlow] = useState<boolean>(true);

  // 3D Mouse Parallax
  const [rotateX, setRotateX] = useState<number>(0);
  const [rotateY, setRotateY] = useState<number>(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<any>(null);

  // Sound synthesis utility
  const playSoundEffect = (type: "click" | "chime" | "lunar") => {
    if (typeof window === "undefined") return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === "lunar") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(432, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.25);
      } else if (type === "chime") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(528, ctx.currentTime);
        gain.gain.setValueAtTime(0.07, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.85);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(360, ctx.currentTime);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      }
    } catch {}
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!is3DParallax || !canvasRef.current || activeStation !== null) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    setRotateY(x * 12); // -6deg to +6deg
    setRotateX(-y * 8); // -4deg to +4deg
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setHoveredHotspot(null);
  };

  // Ambient sound synthesizer: Night Breeze & Crickets or 432Hz Calm
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (ambientSound === "off") {
      if (noiseNodeRef.current) {
        try {
          noiseNodeRef.current.stop();
          noiseNodeRef.current.disconnect();
        } catch {}
        noiseNodeRef.current = null;
      }
      return;
    }

    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      if (noiseNodeRef.current) {
        try {
          noiseNodeRef.current.stop();
          noiseNodeRef.current.disconnect();
        } catch {}
      }

      if (ambientSound === "crickets") {
        // Soft nocturnal wind & night ambient noise
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 0.15;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(650, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.06, ctx.currentTime);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
        noiseNodeRef.current = noise;
      } else if (ambientSound === "waves") {
        // Pure 432 Hz theta restorative frequency
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(216, ctx.currentTime); // sub-octave
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        noiseNodeRef.current = osc;
      }
    } catch {}

    return () => {
      if (noiseNodeRef.current) {
        try {
          noiseNodeRef.current.stop();
          noiseNodeRef.current.disconnect();
        } catch {}
        noiseNodeRef.current = null;
      }
    };
  }, [ambientSound]);

  const toggleSound = () => {
    playSoundEffect("click");
    if (ambientSound === "off") setAmbientSound("crickets");
    else if (ambientSound === "crickets") setAmbientSound("waves");
    else setAmbientSound("off");
  };

  const handleOpenStation = (id: ActiveStation) => {
    playSoundEffect("lunar");
    setActiveStation(id);
  };

  // Hotspot station positions on the Moon & Blossoms background
  const hotspots = [
    {
      id: "breathing",
      defaultName: "Guided Box Breathing",
      tagline: "4-4-4-4 Lunar Rhythm • Inhale • Hold • Exhale",
      objectName: "Golden Supermoon",
      icon: Wind,
      top: "42%",
      left: "53%",
      width: "28%",
      height: "36%",
      badgePos: "-top-12 left-1/2 -translate-x-1/2",
      color: "bg-amber-500",
      ringColor: "ring-amber-300",
    },
    {
      id: "grounding",
      defaultName: "5-4-3-2-1 Grounding",
      tagline: "Panic De-escalation & Sensory Anchor",
      objectName: "Blue Blossom Branch",
      icon: Flower2,
      top: "56%",
      left: "14%",
      width: "24%",
      height: "32%",
      badgePos: "top-2 left-6",
      color: "bg-blue-600",
      ringColor: "ring-blue-400",
    },
    {
      id: "journal",
      defaultName: "Daily Mood Journal",
      tagline: "Encrypted Reflections & Wellness Check-In",
      objectName: "Starlight Notes",
      icon: Smile,
      top: "80%",
      left: "48%",
      width: "26%",
      height: "18%",
      badgePos: "bottom-12 left-1/2 -translate-x-1/2",
      color: "bg-emerald-600",
      ringColor: "ring-emerald-400",
    },
    {
      id: "assessment",
      defaultName: "Clinical Self-Assessment",
      tagline: "PHQ-9 Depression & GAD-7 Anxiety Screener",
      objectName: "Celestial Canvas",
      icon: Activity,
      top: "16%",
      left: "76%",
      width: "20%",
      height: "24%",
      badgePos: "top-2 right-4",
      color: "bg-indigo-600",
      ringColor: "ring-indigo-400",
    },
    {
      id: "education",
      defaultName: "Myth vs Fact Library",
      tagline: "Destigmatizing 3D Flip Cards & Reads",
      objectName: "Moonlight Library",
      icon: BookOpen,
      top: "52%",
      left: "80%",
      width: "18%",
      height: "28%",
      badgePos: "top-3 right-6",
      color: "bg-purple-600",
      ringColor: "ring-purple-400",
    },
    {
      id: "helplines",
      defaultName: "24/7 Helpline Directory",
      tagline: "Tele-MANAS (14416) • KIRAN • NIMHANS",
      objectName: "Emergency Beacon",
      icon: PhoneCall,
      top: "16%",
      left: "14%",
      width: "18%",
      height: "22%",
      badgePos: "top-2 left-4",
      color: "bg-crisis-600",
      ringColor: "ring-crisis-400",
    },
  ];

  // Camera zoom coordinates
  const getCameraStyle = () => {
    if (!activeStation) return { scale: 1, x: "0%", y: "0%" };
    switch (activeStation) {
      case "breathing":
        return { scale: 1.45, x: "-3%", y: "-5%" };
      case "grounding":
        return { scale: 1.4, x: "24%", y: "-15%" };
      case "journal":
        return { scale: 1.35, x: "0%", y: "-25%" };
      case "assessment":
        return { scale: 1.4, x: "-22%", y: "20%" };
      case "education":
        return { scale: 1.4, x: "-25%", y: "-8%" };
      case "helplines":
        return { scale: 1.45, x: "24%", y: "18%" };
      default:
        return { scale: 1, x: "0%", y: "0%" };
    }
  };

  const camera = getCameraStyle();

  return (
    <div
      className={`transition-all duration-500 ease-in-out ${
        isFullScreen
          ? "fixed inset-0 z-50 w-screen h-screen bg-black overflow-hidden flex flex-col"
          : "relative w-full space-y-6"
      }`}
    >
      {/* 3D Full-Bleed Spatial Canvas */}
      <div
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`relative w-full overflow-hidden select-none group transition-all duration-500 ${
          isFullScreen
            ? "flex-1 h-full w-full rounded-none"
            : "h-[78vh] sm:h-[85vh] max-h-[920px] rounded-3xl shadow-2xl border border-white/20 [perspective:1400px]"
        }`}
      >
        {/* Animated 3D Stage */}
        <motion.div
          animate={{
            rotateX: activeStation ? 0 : rotateX,
            rotateY: activeStation ? 0 : rotateY,
            scale: camera.scale,
            x: camera.x,
            y: camera.y,
          }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
          className="relative w-full h-full [transform-style:preserve-3d]"
        >
          {/* Main Moon & Blossoms Image Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/moon-bg.jpg"
            alt="Lunar Sanctuary 3D Background"
            className="w-full h-full object-cover object-center pointer-events-none transform scale-[1.03]"
          />

          {/* Golden Lunar Corona Glow (Breathing Pulse) */}
          {moonGlow && (
            <motion.div
              animate={{
                scale: [1, 1.08, 1],
                opacity: [0.65, 0.95, 0.65],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute pointer-events-none rounded-full"
              style={{
                top: "22%",
                left: "35%",
                width: "36%",
                height: "44%",
                background:
                  "radial-gradient(circle, rgba(251, 191, 36, 0.45) 0%, rgba(245, 158, 11, 0.2) 50%, transparent 75%)",
                mixBlendMode: "screen",
              }}
            />
          )}

          {/* Floating Blue Blossom Petals Animation */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: `${15 + (i * 11)}%`,
                  y: "-10%",
                  opacity: 0,
                  rotate: 0,
                }}
                animate={{
                  y: ["0%", "110%"],
                  x: [`${15 + (i * 11)}%`, `${10 + (i * 11) + (i % 2 === 0 ? 8 : -8)}%`],
                  opacity: [0, 0.7, 0.7, 0],
                  rotate: [0, 180 + i * 40],
                }}
                transition={{
                  duration: 9 + i * 2,
                  repeat: Infinity,
                  delay: i * 1.5,
                  ease: "easeInOut",
                }}
                className="absolute w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-blue-300/60 blur-[0.5px]"
              />
            ))}
          </div>

          {/* Subtle Ambient Night Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/30 pointer-events-none" />

          {/* Interactive Celestial Hotspots */}
          {hotspots.map((spot) => {
            const isHovered = hoveredHotspot === spot.id;
            const Icon = spot.icon;

            return (
              <div
                key={spot.id}
                style={{
                  top: spot.top,
                  left: spot.left,
                  width: spot.width,
                  height: spot.height,
                  transform: "translate(-50%, -50%)",
                }}
                onMouseEnter={() => {
                  setHoveredHotspot(spot.id);
                  playSoundEffect("click");
                }}
                onMouseLeave={() => setHoveredHotspot(null)}
                onClick={() => handleOpenStation(spot.id as ActiveStation)}
                className="absolute cursor-pointer transition-all duration-300 z-20 group/spot flex items-center justify-center"
              >
                {/* Glowing Serene Breath Aura */}
                <div className="relative flex items-center justify-center">
                  <motion.span
                    animate={{
                      scale: [1, 1.25, 1],
                      opacity: [0.3, 0.65, 0.3],
                    }}
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className={`absolute w-14 h-14 rounded-full ${spot.color} blur-md`}
                  />

                  {/* Center Floating Glass Orb */}
                  <button
                    type="button"
                    aria-label={`Open ${spot.defaultName}`}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${spot.color} text-white flex items-center justify-center shadow-2xl border border-white/30 transform group-hover/spot:scale-115 transition-all duration-300 backdrop-blur-xl group-hover/spot:border-amber-300`}
                  >
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>

                  {/* Floating Pill with Station Info */}
                  <div
                    className={`absolute ${spot.badgePos} pointer-events-none transition-all duration-300 z-30 ${
                      isHovered
                        ? "opacity-100 translate-y-0 scale-100"
                        : "opacity-0 translate-y-2 scale-95"
                    }`}
                  >
                    <div className="px-4 py-2.5 rounded-2xl bg-slate-950/95 text-white backdrop-blur-2xl shadow-2xl border border-white/20 flex flex-col whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold tracking-tight text-white">
                          {spot.defaultName}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-300 font-medium mt-0.5">
                        {spot.tagline}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subtle aura ring on hover */}
                <div
                  className={`absolute inset-0 rounded-full border border-dashed border-amber-300/40 transition-opacity duration-300 pointer-events-none ${
                    isHovered ? "opacity-100 scale-105" : "opacity-0"
                  }`}
                />
              </div>
            );
          })}
        </motion.div>

        {/* Top HUD Controls Floating Over Moon Sanctuary */}
        <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
          {/* Sanctuary Badge */}
          <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-xl text-white border border-white/15 text-xs font-bold shadow-2xl">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="tracking-wide">Lunar Sanctuary</span>
            <span className="hidden sm:inline text-[10px] text-amber-200/80 font-normal">
              • Tap the Moon to breathe
            </span>
          </div>

          {/* Quick HUD Toggles */}
          <div className="pointer-events-auto flex items-center gap-2">
            {/* Lunar Glow Toggle */}
            <button
              onClick={() => setMoonGlow(!moonGlow)}
              className={`p-2.5 rounded-2xl border text-xs font-bold transition-all shadow-md ${
                moonGlow
                  ? "bg-amber-500 text-slate-950 border-amber-400 shadow-amber-500/30"
                  : "bg-slate-950/80 text-slate-400 border-white/15 hover:text-white"
              }`}
              title={moonGlow ? "Lunar Corona: Glowing" : "Lunar Corona: Soft"}
            >
              <Moon className="w-4 h-4 fill-current" />
            </button>

            {/* Ambient Soundscape Toggle */}
            <button
              onClick={toggleSound}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold transition-all shadow-md ${
                ambientSound !== "off"
                  ? "bg-blue-600 text-white shadow-blue-600/30"
                  : "bg-slate-950/80 text-slate-300 border border-white/15 hover:bg-slate-900"
              }`}
              title="Toggle calming night breeze or 432Hz theta frequency"
            >
              {ambientSound === "off" && <VolumeX className="w-4 h-4 text-slate-400" />}
              {ambientSound === "crickets" && <CloudRain className="w-4 h-4 text-blue-300 animate-bounce" />}
              {ambientSound === "waves" && <Volume2 className="w-4 h-4 text-amber-300 animate-pulse" />}
              <span className="hidden sm:inline">
                {ambientSound === "off" && "Muted"}
                {ambientSound === "crickets" && "Night Breeze"}
                {ambientSound === "waves" && "432Hz Theta"}
              </span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-2.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 text-white border border-white/15 text-xs font-bold transition-all shadow-md"
              title={isFullScreen ? "Exit Fullscreen" : "Full Screen Sanctuary"}
            >
              {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Bottom Floating Quick Dial Strip */}
        <div className="absolute bottom-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-950/80 backdrop-blur-xl text-white border border-white/15 text-xs shadow-2xl pointer-events-auto">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-xs text-slate-200">
              Select any celestial station or explore tools below:
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenStation("breathing")}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold border border-amber-500/30"
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Lunar Box Breathing</span>
            </button>

            <button
              onClick={() => handleOpenStation("helplines")}
              className="px-3.5 py-1.5 rounded-xl bg-crisis-600 hover:bg-crisis-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-crisis-600/30"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-bounce" />
              <span>24/7 Helpline (14416)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dock Bar with Default Names */}
      {!isFullScreen && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {hotspots.map((spot) => {
            const Icon = spot.icon;
            const isActive = activeStation === spot.id;
            return (
              <button
                key={spot.id}
                onClick={() => handleOpenStation(spot.id as ActiveStation)}
                className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 transform hover:-translate-y-0.5 backdrop-blur-xl ${
                  isActive
                    ? "bg-slate-900/90 border-amber-400 shadow-xl ring-2 ring-amber-400/40"
                    : "bg-slate-950/70 border-white/10 hover:bg-slate-900/80"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-1.5 rounded-xl ${spot.color} text-white`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">{spot.objectName}</span>
                </div>
                <span className="text-xs font-black text-white line-clamp-1">
                  {spot.defaultName}
                </span>
                <span className="text-[10px] text-slate-300 line-clamp-1 mt-0.5">
                  {spot.tagline}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* In-Sanctuary Frosted Glass Modal Drawer */}
      <AnimatePresence>
        {activeStation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-xl animate-fade-in">
            <motion.div
              initial={{ scale: 0.93, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.93, opacity: 0, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-4xl bg-slate-900/95 backdrop-blur-2xl text-white rounded-3xl shadow-2xl border border-white/15 overflow-hidden max-h-[92vh] flex flex-col"
            >
              {/* Header */}
              <div className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between bg-slate-950/40">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg font-bold">
                    {activeStation === "breathing" && <Wind className="w-5 h-5 text-slate-950" />}
                    {activeStation === "journal" && <Smile className="w-5 h-5 text-slate-950" />}
                    {activeStation === "grounding" && <Flower2 className="w-5 h-5 text-slate-950" />}
                    {activeStation === "assessment" && <Activity className="w-5 h-5 text-slate-950" />}
                    {activeStation === "education" && <BookOpen className="w-5 h-5 text-slate-950" />}
                    {activeStation === "helplines" && <PhoneCall className="w-5 h-5 text-slate-950" />}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {activeStation === "breathing" && "Guided Box Breathing (4-4-4-4 Lunar Cadence)"}
                      {activeStation === "journal" && "Daily Mood & Wellness Journal"}
                      {activeStation === "grounding" && "5-4-3-2-1 Sensory Grounding"}
                      {activeStation === "assessment" && "Clinical Self-Assessment (PHQ-9 & GAD-7)"}
                      {activeStation === "education" && "Mental Health Myth vs Fact Library"}
                      {activeStation === "helplines" && "24/7 Verified Emergency Helplines"}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Lunar Sanctuary • 100% Confidential & Offline Ready
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    playSoundEffect("click");
                    setActiveStation(null);
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Close Station"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
                {activeStation === "breathing" && (
                  <div className="space-y-4">
                    <p className="text-xs text-amber-200/90 text-center max-w-md mx-auto">
                      Breathe in sync with the glowing moon. Inhale 4s, hold gently 4s, exhale smoothly 4s, hold 4s.
                    </p>
                    <BoxBreathing />
                  </div>
                )}

                {activeStation === "journal" && (
                  <div className="space-y-4">
                    <MoodJournal />
                  </div>
                )}

                {activeStation === "grounding" && (
                  <div className="space-y-4">
                    <GroundingExercise />
                  </div>
                )}

                {activeStation === "assessment" && (
                  <div className="p-6 text-center space-y-4 bg-slate-950/60 rounded-2xl border border-white/10">
                    <Activity className="w-12 h-12 text-indigo-400 mx-auto" />
                    <h4 className="text-xl font-bold text-white">
                      Clinical Self-Assessments (PHQ-9 & GAD-7)
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                      Standard, validated psychiatric screening tools for depression and generalized anxiety with automatic safety escalation.
                    </p>
                    <div className="pt-2 flex justify-center gap-3">
                      <Link
                        href="/assessments"
                        className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md"
                      >
                        Launch Assessment Form
                      </Link>
                    </div>
                  </div>
                )}

                {activeStation === "education" && (
                  <div className="p-6 text-center space-y-4 bg-slate-950/60 rounded-2xl border border-white/10">
                    <BookOpen className="w-12 h-12 text-purple-400 mx-auto" />
                    <h4 className="text-xl font-bold text-white">
                      Mental Health Awareness & Myth-Busters
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                      Explore interactive 3D Myth vs Fact flip cards and practical guides tailored for engineering students on burnout and sleep.
                    </p>
                    <div className="pt-2 flex justify-center gap-3">
                      <Link
                        href="/education"
                        className="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-md"
                      >
                        Open Myth-Busters & Articles
                      </Link>
                    </div>
                  </div>
                )}

                {activeStation === "helplines" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          Verified 24/7 Helplines (Offline Ready)
                        </h4>
                        <p className="text-xs text-slate-400">1-Tap Dialing • Free & Confidential</p>
                      </div>
                      <Link
                        href="/helplines"
                        className="text-xs font-bold text-amber-400 hover:underline"
                      >
                        View Full Filter Directory →
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {FALLBACK_HELPLINES.slice(0, 4).map((h) => (
                        <HelplineCard key={h.id} helpline={h} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
