"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  PhoneCall,
  ShieldCheck,
  Clock,
  Globe,
  AlertTriangle,
} from "lucide-react";
import { Helpline } from "@/types";

export default function AdminPage() {
  const [helplines, setHelplines] = useState<Helpline[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHelpline, setEditingHelpline] = useState<Helpline | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    altPhoneNumber: "",
    description: "",
    category: "CRISIS",
    scope: "NATIONAL",
    operatingHours: "24/7 (365 Days)",
    is24x7: true,
    languages: "English, Kannada, Hindi",
    website: "",
    address: "",
    tollFree: true,
    verified: true,
    verificationBody: "Ministry of Health & Family Welfare (MoHFW)",
    priority: 50,
  });

  useEffect(() => {
    fetchHelplines();
  }, []);

  const fetchHelplines = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/helplines");
      const json = await res.json();
      if (json.success && json.data) {
        setHelplines(json.data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingHelpline(null);
    setFormData({
      name: "",
      phoneNumber: "",
      altPhoneNumber: "",
      description: "",
      category: "CRISIS",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Kannada, Hindi",
      website: "",
      address: "",
      tollFree: true,
      verified: true,
      verificationBody: "MoHFW / Regional Medical Board",
      priority: 50,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (h: Helpline) => {
    setEditingHelpline(h);
    setFormData({
      name: h.name,
      phoneNumber: h.phoneNumber,
      altPhoneNumber: h.altPhoneNumber || "",
      description: h.description,
      category: h.category,
      scope: h.scope,
      operatingHours: h.operatingHours,
      is24x7: h.is24x7,
      languages: h.languages,
      website: h.website || "",
      address: h.address || "",
      tollFree: h.tollFree,
      verified: h.verified,
      verificationBody: h.verificationBody || "",
      priority: h.priority,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingHelpline) {
        // PUT update
        const res = await fetch(`/api/helplines/${editingHelpline.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const json = await res.json();
        if (json.success) {
          setStatusMessage({ text: "Helpline updated successfully!", type: "success" });
          setIsModalOpen(false);
          await fetchHelplines();
        } else {
          setStatusMessage({ text: json.error || "Update failed", type: "error" });
        }
      } else {
        // POST create
        const res = await fetch("/api/helplines", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const json = await res.json();
        if (json.success) {
          setStatusMessage({ text: "Helpline created successfully!", type: "success" });
          setIsModalOpen(false);
          await fetchHelplines();
        } else {
          setStatusMessage({ text: json.error || "Creation failed", type: "error" });
        }
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: "error" });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete helpline: "${name}"?`)) return;
    try {
      const res = await fetch(`/api/helplines/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setStatusMessage({ text: "Helpline deleted.", type: "success" });
        await fetchHelplines();
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: "error" });
    }
  };

  const handleToggle24x7 = async (h: Helpline) => {
    try {
      const res = await fetch(`/api/helplines/${h.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is24x7: !h.is24x7 }),
      });
      if (res.ok) {
        await fetchHelplines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleVerified = async (h: Helpline) => {
    try {
      const res = await fetch(`/api/helplines/${h.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified: !h.verified }),
      });
      if (res.ok) {
        await fetchHelplines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReseed = async () => {
    if (!confirm("Check and reseed initial verified helplines in the database?")) return;
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setStatusMessage({ text: json.message, type: "success" });
        await fetchHelplines();
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: "error" });
    }
  };

  const filtered = helplines.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.phoneNumber.includes(search) ||
      h.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold mb-2">
            <Settings className="w-3.5 h-3.5" />
            <span>Module E: Administrative Directory CMS</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Helpline Management Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Author, verify, update hours, or add new verified mental health helplines with RESTful CRUD synchronization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReseed}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Verify Seed</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-brand-600/30 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Helpline</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between animate-fade-in ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-crisis-50 text-crisis-800 border border-crisis-200"
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-75">
            ✕
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-400 font-semibold uppercase">Total Helplines</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {helplines.length}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-400 font-semibold uppercase">24/7 Available</span>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">
            {helplines.filter((h) => h.is24x7).length}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-400 font-semibold uppercase">Toll-Free Lines</span>
          <p className="text-2xl sm:text-3xl font-black text-brand-600 mt-1">
            {helplines.filter((h) => h.tollFree).length}
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter helplines table by name, number, or category..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {/* Admin Management Table */}
      <div className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg">
        <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-100/80 dark:bg-slate-800/80 uppercase tracking-wider text-[11px] font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="py-4 px-6">Helpline Name</th>
              <th className="py-4 px-6">Phone Numbers</th>
              <th className="py-4 px-6">Category / Scope</th>
              <th className="py-4 px-6">24/7 Status</th>
              <th className="py-4 px-6">Verification</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                <td className="py-4 px-6">
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-400 line-clamp-1">{item.description}</div>
                </td>
                <td className="py-4 px-6 font-mono font-semibold text-slate-800 dark:text-slate-200">
                  <div>{item.phoneNumber}</div>
                  {item.altPhoneNumber && (
                    <div className="text-[10px] text-slate-400">{item.altPhoneNumber}</div>
                  )}
                </td>
                <td className="py-4 px-6">
                  <div className="flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px]">
                      {item.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px]">
                      {item.scope}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => handleToggle24x7(item)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                      item.is24x7
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {item.is24x7 ? "24/7 Active" : "Scheduled Hours"}
                  </button>
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => handleToggleVerified(item)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-brand-700 dark:text-brand-400"
                  >
                    {item.verified ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Verified</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-slate-400" />
                        <span>Unverified</span>
                      </>
                    )}
                  </button>
                </td>
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEditModal(item)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-brand-600 hover:bg-slate-50 transition-colors"
                      title="Edit helpline"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-crisis-600 hover:bg-slate-50 transition-colors"
                      title="Delete helpline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingHelpline ? "Edit Helpline Listing" : "Add New Verified Helpline"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Helpline Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Primary Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Alt Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.altPhoneNumber}
                    onChange={(e) => setFormData({ ...formData, altPhoneNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="CRISIS">CRISIS & SUICIDE</option>
                    <option value="DEPRESSION">DEPRESSION</option>
                    <option value="STUDENT_YOUTH">STUDENT & YOUTH</option>
                    <option value="SUBSTANCE_ABUSE">SUBSTANCE ABUSE</option>
                    <option value="GENERAL">GENERAL</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Scope / Region *
                  </label>
                  <select
                    value={formData.scope}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="NATIONAL">NATIONAL (India)</option>
                    <option value="KARNATAKA">KARNATAKA / BENGALURU</option>
                    <option value="REGIONAL">REGIONAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Operating Hours *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.operatingHours}
                    onChange={(e) => setFormData({ ...formData, operatingHours: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Supported Languages (comma-separated) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.languages}
                  onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                  placeholder="e.g. English, Kannada, Hindi"
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Website URL
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Verification Body
                  </label>
                  <input
                    type="text"
                    value={formData.verificationBody}
                    onChange={(e) => setFormData({ ...formData, verificationBody: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.is24x7}
                    onChange={(e) => setFormData({ ...formData, is24x7: e.target.checked })}
                    className="w-4 h-4 text-brand-600 rounded"
                  />
                  <span>24/7 Availability</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.tollFree}
                    onChange={(e) => setFormData({ ...formData, tollFree: e.target.checked })}
                    className="w-4 h-4 text-brand-600 rounded"
                  />
                  <span>Toll-Free Helpline</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.verified}
                    onChange={(e) => setFormData({ ...formData, verified: e.target.checked })}
                    className="w-4 h-4 text-brand-600 rounded"
                  />
                  <span>Verified Entity</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md"
                >
                  {editingHelpline ? "Save Changes" : "Create Helpline"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
