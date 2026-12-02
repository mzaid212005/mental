"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  MessageSquare,
  Stethoscope,
  User,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Clock,
  CheckCheck,
} from "lucide-react";

export interface ChatMessageItem {
  id: string;
  consultationId?: string | null;
  roomId?: string | null;
  patientId?: string | null;
  senderRole: string; // "DOCTOR" | "PATIENT" | "ADMIN"
  senderName: string;
  content: string;
  createdAt: string;
}

interface ConsultationChatProps {
  consultationId?: string;
  roomId?: string;
  patientCode?: string;
  currentUserRole?: "DOCTOR" | "PATIENT" | "ADMIN";
  currentUserName?: string;
  isCompact?: boolean;
  title?: string;
  subtitle?: string;
}

export default function ConsultationChat({
  consultationId,
  roomId,
  patientCode,
  currentUserRole = "PATIENT",
  currentUserName,
  isCompact = false,
  title = "Clinical Chat & Messages",
  subtitle = "Direct real-time communication between doctor and patient",
}: ConsultationChatProps) {
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const fetchMessages = async () => {
    try {
      const params = new URLSearchParams();
      if (consultationId) params.append("consultationId", consultationId);
      if (roomId) params.append("roomId", roomId);
      if (patientCode) params.append("patientCode", patientCode);

      if (!params.toString()) return;

      const res = await fetch(`/api/chat/messages?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.messages) {
        setMessages(data.messages);
      }
    } catch (err: any) {
      console.error("Error loading chat messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3500); // 3.5s real-time poll
    return () => clearInterval(interval);
  }, [consultationId, roomId, patientCode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText !== undefined ? customText : inputText;
    if (!textToSend.trim() || sending) return;

    setSending(true);
    setError("");

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultationId,
          roomId,
          patientCode,
          content: textToSend.trim(),
          senderRole: currentUserRole,
          senderName: currentUserName,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to deliver message.");
      }

      if (customText === undefined) {
        setInputText("");
      }
      setMessages((prev) => [...prev, data.message]);
    } catch (err: any) {
      setError(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const doctorQuickChips = [
    "Hello! How are you feeling right now?",
    "I've updated your care plan with exercises.",
    "Can you hear and see me clearly?",
  ];

  const patientQuickChips = [
    "Hello doctor, I'm ready.",
    "I had a question regarding the suggestions.",
    "Audio and video are working well.",
  ];

  const quickChips = currentUserRole === "DOCTOR" || currentUserRole === "ADMIN" ? doctorQuickChips : patientQuickChips;

  return (
    <div
      className={`flex flex-col rounded-3xl bg-slate-900/95 border border-white/10 shadow-2xl overflow-hidden backdrop-blur-xl ${
        isCompact ? "h-[450px]" : "h-[560px]"
      }`}
    >
      {/* Chat Header */}
      <div className="px-5 py-3.5 bg-slate-950/80 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-600 flex items-center justify-center text-white shadow-md">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <span>{title}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[10px] text-slate-400">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchMessages}
            title="Refresh chat"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/30">
            End-to-End Logged
          </span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-slate-700">
        {loading && messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
            <Clock className="w-5 h-5 animate-spin text-blue-400" />
            <span className="text-xs">Loading secure consultation messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-slate-400">
            <div className="w-10 h-10 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-300">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-300">No messages yet</p>
            <p className="text-[11px] text-slate-400 max-w-xs">
              Begin your conversation below. Messages are securely stored and visible to you and your attending clinician.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isDoctor = msg.senderRole === "DOCTOR" || msg.senderRole === "ADMIN";
            const isMe =
              (currentUserRole === "DOCTOR" && isDoctor) ||
              (currentUserRole === "ADMIN" && isDoctor) ||
              (currentUserRole === "PATIENT" && !isDoctor);

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"} space-y-1`}
              >
                {/* Sender badge */}
                <div className="flex items-center gap-1.5 px-1 text-[10px] text-slate-400">
                  {isDoctor ? (
                    <Stethoscope className="w-3 h-3 text-blue-400 shrink-0" />
                  ) : (
                    <User className="w-3 h-3 text-emerald-400 shrink-0" />
                  )}
                  <span className={`font-semibold ${isDoctor ? "text-blue-300" : "text-emerald-300"}`}>
                    {msg.senderName}
                  </span>
                  <span className="text-[9px] text-slate-400">
                    • {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>

                {/* Message bubble */}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-md ${
                    isDoctor
                      ? isMe
                        ? "bg-gradient-to-r from-blue-700 to-indigo-700 text-white border border-blue-400/40 rounded-tr-none"
                        : "bg-slate-800/95 text-slate-100 border border-blue-500/30 rounded-tl-none"
                      : isMe
                      ? "bg-gradient-to-r from-emerald-700 to-teal-700 text-white border border-emerald-400/40 rounded-tr-none"
                      : "bg-slate-800/95 text-slate-100 border border-emerald-500/30 rounded-tl-none"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-3 py-2 bg-slate-950/60 border-t border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          Quick:
        </span>
        {quickChips.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(undefined, chip)}
            disabled={sending}
            className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-white/10 text-slate-300 text-[10px] whitespace-nowrap transition-colors disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input & Send Form */}
      <form onSubmit={handleSendMessage} className="p-3 bg-slate-950/90 border-t border-white/10 space-y-2">
        {error && (
          <div className="px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 text-[11px] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message as ${currentUserName || (currentUserRole === "DOCTOR" ? "Doctor" : "Patient")}...`}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? "..." : "Send"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
