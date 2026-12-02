"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartHandshake,
  PhoneCall,
  Menu,
  X,
  Activity,
  Compass,
  BookOpen,
  Shield,
  Lock,
  User,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/helplines", label: "Helpline Directory", icon: PhoneCall },
    { href: "/assessments", label: "Clinical Screening", icon: Activity },
    { href: "/consultation", label: "Connect with Doctor", icon: HeartHandshake },
    { href: "/tools", label: "Coping & Breathing", icon: Compass },
    { href: "/education", label: "Awareness & Myths", icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-2xl border-b border-white/10 text-white transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand */}
          <Link
            href="/"
            className="flex items-center gap-3.5 group focus:outline-none"
            aria-label="Lunar Haven Home"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-amber-500 p-0.5 shadow-lg shadow-blue-900/30 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <HeartHandshake className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400 group-hover:text-amber-300 transition-colors" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black tracking-tight text-white">
                  LUNAR HAVEN
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30 uppercase tracking-wider">
                  Sanctuary
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-300 font-medium tracking-wide">
                VTU Topic 43 • Mental Health & Crisis Platform
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 bg-slate-900/50 p-1.5 rounded-2xl border border-white/5">
            {navLinks.map((link) => {
              const isActive = pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4 opacity-80" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Direct 1-Tap 24/7 Emergency Crisis Button */}
            <a
              href="tel:14416"
              className="flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-crisis-600 hover:bg-crisis-500 active:bg-crisis-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-crisis-600/30 transition-all transform hover:-translate-y-0.5 ring-2 ring-crisis-500/40"
              title="Immediate Crisis Call to Tele-MANAS (14416)"
            >
              <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-bounce shrink-0" />
              <span>
                <span className="hidden sm:inline">24/7 </span>Dial 14416
              </span>
            </a>

            {/* Patient Portal Button */}
            <Link
              href="/patient-portal"
              aria-label="Patient Portal Login"
              title="Patient Login / Register"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-500/30 bg-blue-600/10 text-blue-300 hover:text-white hover:bg-blue-600/20 transition-colors text-xs font-semibold"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Patient</span>
              <span className="hidden lg:inline"> Portal</span>
            </Link>

            {/* Discreet Staff Portal Link */}
            <Link
              href="/clinical-portal"
              aria-label="Clinical Staff Portal"
              title="Authorized Clinical & Staff Portal"
              className="p-2 sm:p-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-amber-300 hover:bg-white/5 transition-colors hidden md:flex items-center justify-center"
            >
              <Lock className="w-4 h-4" />
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-white/10 text-slate-200 hover:bg-white/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-slate-950/95 backdrop-blur-2xl px-4 py-4 space-y-2 animate-fade-in">
          {navLinks.map((link) => {
            const isActive = pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white font-bold"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4 text-amber-400" />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-2 border-t border-white/10 space-y-2">
            <Link
              href="/patient-portal"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-blue-600/15 text-blue-300 text-xs font-semibold border border-blue-500/20"
            >
              <User className="w-3.5 h-3.5 text-blue-400" />
              <span>Patient Login / Register</span>
            </Link>

            <a
              href="tel:18005990019"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-900 text-slate-200 text-xs font-semibold border border-white/10"
            >
              <PhoneCall className="w-3.5 h-3.5 text-blue-400" />
              <span>KIRAN National Helpline: 1800-599-0019</span>
            </a>

            <Link
              href="/clinical-portal"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-900/60 text-slate-300 text-xs font-semibold border border-white/5"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Authorized Clinical & Doctor Portal</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
