"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, ExternalLink, X } from "lucide-react";

interface QuickExitButtonProps {
  redirectUrl?: string;
}

export default function QuickExitButton({
  redirectUrl = "https://www.google.com",
}: QuickExitButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleQuickExit = () => {
    // 1. Wipe sensitive session / temporary data
    try {
      sessionStorage.clear();
      // Keep cached directory so offline safety is preserved, but remove active form inputs
      sessionStorage.removeItem("active_assessment");
      sessionStorage.removeItem("temp_journal_draft");
    } catch {
      // ignore
    }

    // 2. Clear document title & immediate hard replace to avoid back-button history
    if (typeof window !== "undefined") {
      document.title = "Google Search";
      window.location.replace(redirectUrl);
    }
  };

  // Keyboard shortcut: Pressing 'Escape' quickly triggers exit
  useEffect(() => {
    let escapeCount = 0;
    let timer: NodeJS.Timeout;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        escapeCount++;
        clearTimeout(timer);
        if (escapeCount >= 2) {
          handleQuickExit();
        } else {
          timer = setTimeout(() => {
            escapeCount = 0;
          }, 1500);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 group">
      {/* Privacy Hint Tooltip */}
      <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-xs backdrop-blur-md shadow-lg border border-slate-700 pointer-events-none transition-all duration-200 opacity-0 group-hover:opacity-100 -translate-x-2">
        <span>Instant Panic Exit (Press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[10px]">Esc</kbd> 2x)</span>
      </div>

      <button
        type="button"
        onClick={handleQuickExit}
        aria-label="Quick Exit to safe page"
        title="Quick Exit - Instantly redirect to Google and wipe temporary screen data"
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-crisis-600 hover:bg-crisis-700 active:bg-crisis-800 text-white font-medium text-sm shadow-xl shadow-crisis-600/30 hover:shadow-crisis-600/50 transition-all duration-200 transform hover:-translate-y-0.5 border border-crisis-500/40 focus:outline-none focus:ring-4 focus:ring-crisis-300"
      >
        <ShieldAlert className="w-4 h-4 animate-pulse" />
        <span className="font-semibold tracking-wide">Quick Exit</span>
        <span className="hidden sm:inline text-xs bg-crisis-700/80 px-2 py-0.5 rounded-full">
          ESC 2x
        </span>
      </button>
    </div>
  );
}
