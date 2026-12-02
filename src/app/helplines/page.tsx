"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Filter,
  PhoneCall,
  ShieldCheck,
  Clock,
  Globe,
  Languages,
  LayoutGrid,
  List,
  Printer,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Helpline, HelplineCategory, HelplineScope } from "@/types";
import { FALLBACK_HELPLINES } from "@/lib/initial-helplines";
import { getHelplinesFromIndexedDB, saveHelplinesToIndexedDB } from "@/lib/offline-storage";
import HelplineCard from "@/components/HelplineCard";

export default function HelplinesPage() {
  const [helplines, setHelplines] = useState<Helpline[]>(FALLBACK_HELPLINES);
  const [loading, setLoading] = useState<boolean>(true);
  const [dataSource, setDataSource] = useState<"api" | "indexeddb" | "fallback">("fallback");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<HelplineCategory>("ALL");
  const [selectedScope, setSelectedScope] = useState<HelplineScope>("ALL");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [only24x7, setOnly24x7] = useState<boolean>(false);
  const [onlyTollFree, setOnlyTollFree] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  useEffect(() => {
    fetchHelplines();
  }, []);

  const fetchHelplines = async () => {
    setLoading(true);
    // 1. Try to fetch from API
    try {
      const res = await fetch("/api/helplines");
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data && json.data.length > 0) {
          setHelplines(json.data);
          setDataSource("api");
          // Cache in IndexedDB for offline access
          saveHelplinesToIndexedDB(json.data).catch((e) => console.warn(e));
          setLoading(false);
          return;
        }
      }
    } catch {
      // API call failed, fallback to IndexedDB
    }

    // 2. Fetch from IndexedDB
    try {
      const cached = await getHelplinesFromIndexedDB();
      if (cached && cached.length > 0) {
        setHelplines(cached);
        setDataSource("indexeddb");
        setLoading(false);
        return;
      }
    } catch {
      // IndexedDB failed, fallback to bundled data
    }

    // 3. Bundled Fallback
    setHelplines(FALLBACK_HELPLINES);
    setDataSource("fallback");
    setLoading(false);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedScope("ALL");
    setSelectedLanguage("ALL");
    setOnly24x7(false);
    setOnlyTollFree(false);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Distinct languages list
  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    helplines.forEach((h) => {
      h.languages.split(",").forEach((l) => set.add(l.trim()));
    });
    return Array.from(set).sort();
  }, [helplines]);

  // Client-side filtering
  const filteredHelplines = useMemo(() => {
    return helplines.filter((item) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          item.name.toLowerCase().includes(q) ||
          item.phoneNumber.toLowerCase().includes(q) ||
          (item.altPhoneNumber && item.altPhoneNumber.toLowerCase().includes(q)) ||
          item.description.toLowerCase().includes(q) ||
          item.languages.toLowerCase().includes(q) ||
          (item.address && item.address.toLowerCase().includes(q));

        if (!matchesSearch) return false;
      }

      // Category
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }

      // Scope
      if (selectedScope !== "ALL" && item.scope !== selectedScope) {
        return false;
      }

      // Language
      if (selectedLanguage !== "ALL") {
        if (!item.languages.toLowerCase().includes(selectedLanguage.toLowerCase())) {
          return false;
        }
      }

      // 24x7
      if (only24x7 && !item.is24x7) {
        return false;
      }

      // Toll Free
      if (onlyTollFree && !item.tollFree) {
        return false;
      }

      return true;
    });
  }, [
    helplines,
    searchQuery,
    selectedCategory,
    selectedScope,
    selectedLanguage,
    only24x7,
    onlyTollFree,
  ]);

  const categories: { label: string; value: HelplineCategory }[] = [
    { label: "All Concerns", value: "ALL" },
    { label: "Crisis & Suicide", value: "CRISIS" },
    { label: "Depression", value: "DEPRESSION" },
    { label: "Student & Youth", value: "STUDENT_YOUTH" },
    { label: "Substance Abuse", value: "SUBSTANCE_ABUSE" },
    { label: "General Support", value: "GENERAL" },
  ];

  const scopes: { label: string; value: HelplineScope }[] = [
    { label: "All Regions", value: "ALL" },
    { label: "National (India)", value: "NATIONAL" },
    { label: "Karnataka / Bengaluru", value: "KARNATAKA" },
    { label: "Regional", value: "REGIONAL" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Module A: Verified Emergency Helplines</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Helpline Directory & Crisis Access
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Free, confidential, toll-free mental health hotlines in India and Karnataka. One-tap dialing with 100% offline IndexedDB caching.
          </p>
        </div>

        {/* View Mode & Print Options */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === "grid"
                  ? "bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="Directory Table View"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5"
            title="Print or Save Directory PDF"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Box */}
      <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-5">
        {/* Main Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by helpline name (e.g. Tele-MANAS, NIMHANS), phone number, concern, or city..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Pills: Category */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Filter by Concern / Focus:
          </span>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.value}
                onClick={() => setSelectedCategory(c.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedCategory === c.value
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* Scope Dropdown */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Region / Scope
            </label>
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value as HelplineScope)}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-500"
            >
              {scopes.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Language Dropdown */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Spoken Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-brand-500"
            >
              <option value="ALL">All Languages ({availableLanguages.length})</option>
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Toggle 24x7 */}
          <div className="flex items-center sm:pt-6">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={only24x7}
                onChange={(e) => setOnly24x7(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
              />
              <span>24/7 Availability Only</span>
            </label>
          </div>

          {/* Toggle Toll Free & Reset */}
          <div className="flex items-center justify-between sm:pt-6">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyTollFree}
                onChange={(e) => setOnlyTollFree(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
              />
              <span>Toll-Free Only</span>
            </label>

            {(searchQuery || selectedCategory !== "ALL" || selectedScope !== "ALL" || selectedLanguage !== "ALL" || only24x7 || onlyTollFree) && (
              <button
                onClick={handleResetFilters}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong>{filteredHelplines.length}</strong> of {helplines.length} verified helplines
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Cache source: {dataSource === "api" ? "Live API Database" : "IndexedDB Local Offline"}</span>
        </span>
      </div>

      {/* Directory Rendering: Card Grid View */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHelplines.map((helpline) => (
            <HelplineCard key={helpline.id} helpline={helpline} />
          ))}
        </div>
      )}

      {/* Directory Rendering: Table View */}
      {viewMode === "table" && (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-100/80 dark:bg-slate-800/80 uppercase tracking-wider text-[11px] font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-4 px-6">Helpline Name</th>
                <th className="py-4 px-6">Direct Dial</th>
                <th className="py-4 px-6">Category / Scope</th>
                <th className="py-4 px-6">Hours</th>
                <th className="py-4 px-6">Languages</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredHelplines.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">
                      {item.name}
                    </div>
                    {item.verificationBody && (
                      <div className="text-[10px] text-brand-600 dark:text-brand-400 mt-0.5">
                        {item.verificationBody}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                      {item.phoneNumber}
                    </div>
                    {item.altPhoneNumber && (
                      <div className="text-[11px] text-slate-400">{item.altPhoneNumber}</div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                        {item.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px]">
                        {item.scope}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={item.is24x7 ? "text-emerald-600 font-bold" : ""}>
                      {item.operatingHours}
                    </span>
                  </td>
                  <td className="py-4 px-6 max-w-xs truncate">{item.languages}</td>
                  <td className="py-4 px-6 text-right">
                    <a
                      href={`tel:${item.phoneNumber.replace(/[^0-9+]/g, "")}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-sm transition-transform hover:scale-105"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {filteredHelplines.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            No helplines match your current filter criteria
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try resetting your search query or broadening the concern and language filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-xs shadow-md"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
