"use client";

import React, { useState, useEffect } from "react";
import {
  Smile,
  Frown,
  Meh,
  Award,
  AlertCircle,
  Lock,
  Unlock,
  Calendar,
  Trash2,
  ShieldCheck,
  TrendingUp,
  Stethoscope,
  CheckCircle2,
  RefreshCw,
  UserCheck,
  ArrowRight,
  ExternalLink,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { MoodEntry, MoodType } from "@/types";
import {
  saveJournalEntry,
  getJournalEntries,
  deleteJournalEntry,
} from "@/lib/offline-storage";
import { encryptText, decryptText } from "@/lib/crypto-storage";
import Link from "next/link";

const MOODS: { type: MoodType; score: number; label: string; emoji: string; color: string }[] = [
  {
    type: "great",
    score: 5,
    label: "Great",
    emoji: "😄",
    color: "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200",
  },
  {
    type: "good",
    score: 4,
    label: "Good",
    emoji: "🙂",
    color: "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-200",
  },
  {
    type: "neutral",
    score: 3,
    label: "Neutral",
    emoji: "😐",
    color: "border-slate-400 bg-slate-50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200",
  },
  {
    type: "low",
    score: 2,
    label: "Low",
    emoji: "😔",
    color: "border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200",
  },
  {
    type: "distressed",
    score: 1,
    label: "Distressed",
    emoji: "😫",
    color: "border-crisis-500 bg-crisis-50 dark:bg-crisis-950/40 text-crisis-800 dark:text-crisis-200",
  },
];

const PRESET_TAGS = [
  "Exam Stress",
  "Lab Viva",
  "Good Sleep",
  "Insomnia",
  "Placement Prep",
  "Socializing",
  "Coding Grind",
  "Family Pressure",
  "Exercise / Sports",
];

interface DoctorOption {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
}

export default function MoodJournal() {
  const [selectedMood, setSelectedMood] = useState<MoodType>("good");
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [noteText, setNoteText] = useState<string>("");
  const [encryptNotes, setEncryptNotes] = useState<boolean>(false);
  const [passphrase, setPassphrase] = useState<string>("");
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [decryptModalId, setDecryptModalId] = useState<string | null>(null);
  const [decryptPassphrase, setDecryptPassphrase] = useState<string>("");
  const [decryptedCache, setDecryptedCache] = useState<Record<string, string>>({});
  const [decryptError, setDecryptError] = useState<string>("");

  // Doctor Connection & Clinical Monitoring State
  const [patientCode, setPatientCode] = useState<string>("");
  const [connectedDoctor, setConnectedDoctor] = useState<{
    id?: string;
    name: string;
    specialization?: string;
    hospital?: string;
  } | null>(null);
  const [doctorsList, setDoctorsList] = useState<DoctorOption[]>([]);
  const [showDoctorModal, setShowDoctorModal] = useState<boolean>(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [customCodeInput, setCustomCodeInput] = useState<string>("");
  const [connectingDoctor, setConnectingDoctor] = useState<boolean>(false);
  const [connectMsg, setConnectMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    loadEntries();
    fetchDoctors();

    // Check for saved patientCode in localStorage or URL search params
    const storedCode = typeof window !== "undefined"
      ? (localStorage.getItem("patientCode") || localStorage.getItem("lunar_patient_code"))
      : null;
    const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const paramCode = urlParams?.get("code") || storedCode;

    if (paramCode) {
      setPatientCode(paramCode);
      lookupPatientRecord(paramCode);
    }
  }, []);

  const loadEntries = async () => {
    const list = await getJournalEntries();
    setEntries(list);
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch("/api/doctors");
      if (res.ok) {
        const data = await res.json();
        if (data.doctors && data.doctors.length > 0) {
          setDoctorsList(data.doctors);
          setSelectedDoctorId(data.doctors[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load doctors list:", e);
    }
  };

  const lookupPatientRecord = async (code: string) => {
    try {
      const res = await fetch(`/api/journals?patientCode=${encodeURIComponent(code)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.patient) {
          if (data.patient.assignedDoctor) {
            setConnectedDoctor(data.patient.assignedDoctor);
          }
          if (data.entries && data.entries.length > 0) {
            // Merge cloud entries with local entries so doctor feedback is visible
            setEntries((prev) => {
              const localMap = new Map(prev.map((item) => [item.id, item]));
              data.entries.forEach((serverEntry: any) => {
                localMap.set(serverEntry.id, {
                  id: serverEntry.id,
                  timestamp: serverEntry.timestamp,
                  dateStr: serverEntry.dateStr,
                  mood: serverEntry.mood,
                  energy: serverEntry.energy,
                  tags: serverEntry.tags,
                  notes: serverEntry.notes,
                  patientCode: code,
                  isSyncedWithDoctor: true,
                  doctorFeedback: serverEntry.doctorFeedback,
                  reviewedAt: serverEntry.reviewedAt,
                });
              });
              return Array.from(localMap.values()).sort((a, b) => b.timestamp - a.timestamp);
            });
          }
        }
      }
    } catch (e) {
      console.error("Failed to lookup patient record:", e);
    }
  };

  const handleConnectDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnectingDoctor(true);
    setConnectMsg(null);

    try {
      // If user provided existing code, link it
      if (customCodeInput.trim()) {
        const code = customCodeInput.trim().toUpperCase();
        const res = await fetch(`/api/journals?patientCode=${encodeURIComponent(code)}`);
        if (res.ok) {
          const data = await res.json();
          setPatientCode(code);
          if (typeof window !== "undefined") {
            localStorage.setItem("lunar_patient_code", code);
          }
          if (data.patient?.assignedDoctor) {
            setConnectedDoctor(data.patient.assignedDoctor);
          }
          setConnectMsg({
            type: "success",
            text: `Connected to Patient Code ${code}. Your journals are now monitored by your doctor.`,
          });
          setTimeout(() => setShowDoctorModal(false), 1500);
          return;
        } else {
          setConnectMsg({ type: "error", text: "Patient code not found in directory." });
          return;
        }
      }

      // If user wants to generate code and link with selected doctor
      const targetDoc = doctorsList.find((d) => d.id === selectedDoctorId);
      const res = await fetch("/api/journals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctorId || undefined,
          patientAlias: "Journal Patient",
          mood: "good",
          score: 4,
          energy: 3,
          notes: "Initial journal monitoring connection established.",
          tags: ["Clinical Monitoring Connected"],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPatientCode(data.patientCode);
        if (typeof window !== "undefined") {
          localStorage.setItem("lunar_patient_code", data.patientCode);
        }
        if (targetDoc) {
          setConnectedDoctor(targetDoc);
        } else if (data.assignedDoctor) {
          setConnectedDoctor(data.assignedDoctor);
        }
        setConnectMsg({
          type: "success",
          text: `Doctor monitoring enabled! Tracking code: ${data.patientCode}`,
        });
        setTimeout(() => setShowDoctorModal(false), 1500);
      } else {
        setConnectMsg({ type: "error", text: "Failed to establish doctor connection." });
      }
    } catch (err: any) {
      setConnectMsg({ type: "error", text: err.message || "Connection failed." });
    } finally {
      setConnectingDoctor(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    let finalNote = noteText.trim();
    if (finalNote && encryptNotes) {
      if (!passphrase) {
        alert("Please set a passphrase to encrypt your notes.");
        return;
      }
      try {
        finalNote = "[ENCRYPTED]:" + (await encryptText(finalNote, passphrase));
      } catch (err) {
        console.error("Encryption error:", err);
      }
    }

    const currentMoodConfig = MOODS.find((m) => m.type === selectedMood) || MOODS[1];
    let syncedWithDoctor = false;

    // 1. If connected to a doctor, transmit to backend for doctor monitoring
    if (patientCode) {
      try {
        const res = await fetch("/api/journals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            patientCode,
            doctorId: connectedDoctor?.id,
            mood: selectedMood,
            score: currentMoodConfig.score,
            energy: energyLevel,
            notes: finalNote || undefined,
            tags: selectedTags,
          }),
        });
        if (res.ok) {
          syncedWithDoctor = true;
        }
      } catch (err) {
        console.warn("Could not sync immediately to doctor (cached offline):", err);
      }
    }

    const newEntry: MoodEntry = {
      id: "j-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      timestamp: Date.now(),
      dateStr: new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      mood: selectedMood,
      energy: energyLevel,
      tags: selectedTags,
      notes: finalNote || undefined,
      patientCode: patientCode || undefined,
      isSyncedWithDoctor: syncedWithDoctor,
    };

    await saveJournalEntry(newEntry);
    setNoteText("");
    setSelectedTags([]);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
    await loadEntries();
  };

  const handleSyncOfflineWithDoctor = async () => {
    if (!patientCode) {
      setShowDoctorModal(true);
      return;
    }

    setIsSyncing(true);
    try {
      for (const entry of entries) {
        if (!entry.isSyncedWithDoctor) {
          const mConfig = MOODS.find((m) => m.type === entry.mood) || MOODS[1];
          await fetch("/api/journals", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              patientCode,
              doctorId: connectedDoctor?.id,
              mood: entry.mood,
              score: mConfig.score,
              energy: entry.energy,
              notes: entry.notes,
              tags: entry.tags,
            }),
          });
        }
      }
      await lookupPatientRecord(patientCode);
      alert("All journal entries synced with your doctor's clinical monitoring dashboard!");
    } catch (e) {
      alert("Failed to sync entries. Please check connection.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Permanently delete this journal log?")) {
      await deleteJournalEntry(id);
      await loadEntries();
    }
  };

  const handleDecryptEntry = async (id: string, encryptedRaw: string) => {
    setDecryptError("");
    const cipher = encryptedRaw.replace("[ENCRYPTED]:", "");
    try {
      const plaintext = await decryptText(cipher, decryptPassphrase);
      setDecryptedCache((prev) => ({ ...prev, [id]: plaintext }));
      setDecryptModalId(null);
      setDecryptPassphrase("");
    } catch {
      setDecryptError("Invalid passphrase. Decryption failed.");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* ========================================================================= */}
      {/* 1. DOCTOR CLINICAL MONITORING CONNECTION BANNER                           */}
      {/* ========================================================================= */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/20">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-black text-white">Doctor Clinical Monitoring</h4>
                {patientCode ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                    ACTIVE: {patientCode}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    OPTIONAL
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {connectedDoctor
                  ? `Connected with ${connectedDoctor.name} • Dr. monitors mood, energy & notes.`
                  : "Connect your journal to a licensed doctor so they can monitor your wellness trends."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {patientCode ? (
              <button
                type="button"
                onClick={() => setShowDoctorModal(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10 transition-colors"
              >
                Change Doctor
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowDoctorModal(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-blue-600 hover:from-amber-400 hover:to-blue-500 text-slate-950 font-black text-xs shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Connect Doctor</span>
              </button>
            )}
          </div>
        </div>

        {/* Sync alert if patient has offline unsynced entries */}
        {patientCode && entries.some((e) => !e.isSyncedWithDoctor) && (
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
            <span className="text-amber-200">
              You have local entries not yet synced to your doctor's dashboard.
            </span>
            <button
              onClick={handleSyncOfflineWithDoctor}
              disabled={isSyncing}
              className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center gap-1 shadow-md transition-all"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "Syncing..." : "Sync to Doctor"}</span>
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 2. JOURNAL CHECK-IN CARD                                                  */}
      {/* ========================================================================= */}
      <div className="p-6 md:p-8 bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-xl border border-white/10 text-white">
        <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
          <div>
            <h3 className="text-xl font-black text-white">
              Daily Wellness & Mood Check-In
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {patientCode
                ? "Directly connected to doctor monitoring • Client-side encryption supported."
                : "Private local storage on your device • Connect to doctor anytime."}
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-white/10 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{patientCode ? "Clinical Sync Active" : "Private Storage"}</span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Mood Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              How are you feeling right now?
            </label>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {MOODS.map((item) => {
                const isSelected = selectedMood === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setSelectedMood(item.type)}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-200 ${
                      isSelected
                        ? `${item.color} shadow-lg scale-105 ring-2 ring-white/20`
                        : "border-white/10 bg-slate-950/50 hover:border-white/20 text-slate-400"
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl mb-1">{item.emoji}</span>
                    <span className="text-[11px] font-bold tracking-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Energy Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              <span>Energy Level:</span>
              <span className="text-amber-400 font-extrabold text-sm font-mono">
                {energyLevel} / 5
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={energyLevel}
              onChange={(e) => setEnergyLevel(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Exhausted (1)</span>
              <span>Moderate (3)</span>
              <span>Fully Energized (5)</span>
            </div>
          </div>

          {/* Context / Trigger Tags */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              What influenced your mood today? (Optional)
            </label>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {PRESET_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-amber-400 text-slate-950 shadow-md font-bold"
                        : "bg-slate-950/70 border border-white/10 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reflective Note & Optional AES Encryption */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Personal Reflections / Thoughts
              </label>
              <button
                type="button"
                onClick={() => setEncryptNotes(!encryptNotes)}
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                  encryptNotes
                    ? "bg-purple-950 text-purple-300 border-purple-400"
                    : "text-slate-400 hover:text-slate-200 border-transparent"
                }`}
              >
                {encryptNotes ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{encryptNotes ? "AES-256 Encrypted" : "Enable Encryption"}</span>
              </button>
            </div>

            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="What thoughts are sitting with you today? (Visible to your assigned doctor for therapeutic monitoring, or encrypt with AES-256 for zero-knowledge privacy)"
              className="w-full p-3.5 rounded-2xl border border-white/10 bg-slate-950/80 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 text-white placeholder-slate-500"
            />

            {encryptNotes && (
              <div className="mt-2.5 p-3 rounded-xl bg-purple-950/50 border border-purple-500/40 space-y-1.5">
                <label className="text-xs font-semibold text-purple-200 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-purple-400" />
                  <span>Enter Secret Encryption Passphrase</span>
                </label>
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Your personal passkey (required to unlock this note later)"
                  className="w-full px-3 py-2 rounded-lg border border-purple-500/40 bg-slate-950 text-xs focus:ring-2 focus:ring-purple-500 text-white"
                />
                <p className="text-[10px] text-purple-300">
                  Note: Client-side AES-256 encryption. Even the server cannot read notes without your passphrase.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-500 to-blue-600 hover:from-amber-400 hover:to-blue-500 text-slate-950 shadow-xl shadow-blue-950/40 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            <span>Save Daily Journal Log</span>
            {patientCode && <span className="text-xs opacity-75 font-mono">(& Sync with Doctor)</span>}
          </button>

          {savedSuccess && (
            <div className="p-3 bg-emerald-950/80 text-emerald-200 border border-emerald-500/50 rounded-xl text-xs text-center font-bold animate-fade-in flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                {patientCode
                  ? `Mood check-in securely saved and synced with Dr. ${connectedDoctor?.name || "your clinician"}!`
                  : "Mood check-in securely saved to your device!"}
              </span>
            </div>
          )}
        </form>
      </div>

      {/* ========================================================================= */}
      {/* 3. RECENT WELLNESS HISTORY & DOCTOR CLINICAL FEEDBACK                     */}
      {/* ========================================================================= */}
      <div className="p-6 md:p-8 bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-xl border border-white/10 text-white space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            <h4 className="text-lg font-black text-white">
              Recent Wellness History ({entries.length})
            </h4>
          </div>

          {patientCode && (
            <span className="text-xs text-slate-400 font-mono">
              Chart ID: <strong className="text-amber-300">{patientCode}</strong>
            </span>
          )}
        </div>

        {entries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">
            No entries recorded yet. Complete your first mood check-in above!
          </p>
        ) : (
          <div className="space-y-3">
            {entries.slice(0, 10).map((item) => {
              const moodDef = MOODS.find((m) => m.type === item.mood) || MOODS[2];
              const isEncrypted = item.notes?.startsWith("[ENCRYPTED]:");
              const isDecrypted = decryptedCache[item.id];

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-white/10 bg-slate-950/70 flex flex-col gap-2.5 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{moodDef.emoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">
                            {moodDef.label}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            Energy: {item.energy}/5
                          </span>
                          {item.isSyncedWithDoctor && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                              <Stethoscope className="w-2.5 h-2.5" />
                              Doctor Monitored
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3 text-blue-400" />
                        {item.dateStr}
                      </span>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-slate-500 hover:text-crisis-400 transition-colors"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300 text-[10px]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.notes && (
                    <div className="mt-1 pt-2 border-t border-white/10">
                      {isEncrypted ? (
                        isDecrypted ? (
                          <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/40 text-xs text-purple-200">
                            <span className="font-bold flex items-center gap-1 mb-1 text-[10px] text-purple-300">
                              <Unlock className="w-3 h-3" /> Decrypted Note:
                            </span>
                            {isDecrypted}
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-white/5">
                            <span className="text-xs text-slate-400 flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5 text-purple-400" />
                              Encrypted Note (AES-256)
                            </span>
                            <button
                              onClick={() => setDecryptModalId(item.id)}
                              className="text-xs font-semibold text-purple-400 hover:text-purple-300 underline"
                            >
                              Unlock
                            </button>
                          </div>
                        )
                      ) : (
                        <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed italic bg-slate-900/60 p-2.5 rounded-xl border border-white/5">
                          &ldquo;{item.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  )}

                  {/* Doctor Clinical Feedback Card (if provided by doctor) */}
                  {item.doctorFeedback && (
                    <div className="mt-2 p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-300 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                          <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Doctor Clinical Guidance:</span>
                        </span>
                        {item.reviewedAt && (
                          <span className="text-[10px] text-emerald-400/80 font-mono">
                            {new Date(item.reviewedAt).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-emerald-100 font-medium leading-relaxed italic">
                        &ldquo;{item.doctorFeedback}&rdquo;
                      </p>
                    </div>
                  )}

                  {/* Decrypt Modal */}
                  {decryptModalId === item.id && (
                    <div className="p-3 bg-purple-950/60 border border-purple-500/40 rounded-xl space-y-2 mt-2">
                      <span className="text-xs font-semibold text-purple-200">
                        Enter Passphrase to Decrypt:
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={decryptPassphrase}
                          onChange={(e) => setDecryptPassphrase(e.target.value)}
                          placeholder="Your passphrase"
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-purple-500/40 bg-slate-900 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleDecryptEntry(item.id, item.notes || "")}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold"
                        >
                          Decrypt
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDecryptModalId(null);
                            setDecryptError("");
                          }}
                          className="px-2 py-1.5 text-slate-400 hover:text-white text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                      {decryptError && (
                        <p className="text-[11px] text-crisis-400">{decryptError}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 4. MODAL: CONNECT WITH DOCTOR FOR CLINICAL MONITORING                      */}
      {/* ========================================================================= */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-slate-900/95 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Connect Doctor Clinical Monitoring
                  </h3>
                  <p className="text-xs text-slate-400">
                    Share daily mood check-ins & reflections with a certified psychologist
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDoctorModal(false);
                  setConnectMsg(null);
                }}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {connectMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  connectMsg.type === "success"
                    ? "bg-emerald-950/60 border border-emerald-500 text-emerald-200"
                    : "bg-red-950/60 border border-red-500 text-red-200"
                }`}
              >
                {connectMsg.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-400" />
                )}
                <span>{connectMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleConnectDoctor} className="space-y-4">
              {/* Option A: Select Doctor */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block">
                  1. Select Consulting Doctor:
                </label>
                {doctorsList.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {doctorsList.map((doc) => (
                      <label
                        key={doc.id}
                        onClick={() => setSelectedDoctorId(doc.id)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          selectedDoctorId === doc.id
                            ? "bg-blue-950/60 border-blue-400 shadow-md ring-1 ring-blue-400"
                            : "bg-slate-950 border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-white">
                            {doc.name}
                          </div>
                          <div className="text-[11px] text-amber-300">
                            {doc.specialization}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {doc.hospital}
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="doctorSelection"
                          checked={selectedDoctorId === doc.id}
                          onChange={() => setSelectedDoctorId(doc.id)}
                          className="accent-amber-400 w-4 h-4"
                        />
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-400 text-center">
                    Connecting to General Clinical Triage Pool...
                  </div>
                )}
              </div>

              {/* Option B: Enter Existing Patient Code */}
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Or Link Existing Patient Tracking Code:</span>
                  <span className="text-[10px] text-slate-400 font-normal">e.g. PT-4819</span>
                </label>
                <input
                  type="text"
                  value={customCodeInput}
                  onChange={(e) => setCustomCodeInput(e.target.value.toUpperCase())}
                  placeholder="Enter PT-XXXX from previous intake"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs font-mono uppercase text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDoctorModal(false);
                    setConnectMsg(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={connectingDoctor}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-blue-600 hover:from-amber-400 hover:to-blue-500 text-slate-950 font-black text-xs shadow-lg transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {connectingDoctor ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Connecting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Connect & Start Monitoring</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
