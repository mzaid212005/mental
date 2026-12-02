import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar, User, PhoneCall, Share2 } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const article = await prisma.psychoEducationResource.findUnique({
    where: { slug: params.slug },
  });

  if (!article) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <Link
        href="/education"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Psychoeducation Hub</span>
      </Link>

      {/* Article Header */}
      <div className="space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
          {article.category}
        </span>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 border-y border-slate-200 dark:border-slate-800 py-3">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>{article.author || "Clinical Board"}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{article.readTimeMinutes} min read</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(article.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Summary Lead */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-sm font-medium leading-relaxed italic border-l-4 border-brand-500">
        {article.summary}
      </div>

      {/* Article Markdown Body */}
      <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed space-y-4">
        {article.content.split("\n\n").map((paragraph, idx) => {
          if (paragraph.startsWith("### ")) {
            return (
              <h3 key={idx} className="text-xl font-bold text-slate-900 dark:text-white pt-4">
                {paragraph.replace("### ", "")}
              </h3>
            );
          }
          if (paragraph.startsWith("#### ")) {
            return (
              <h4 key={idx} className="text-lg font-bold text-slate-800 dark:text-slate-100 pt-2">
                {paragraph.replace("#### ", "")}
              </h4>
            );
          }
          if (paragraph.startsWith("* ") || paragraph.startsWith("1. ")) {
            return (
              <div key={idx} className="pl-4 space-y-1.5 border-l-2 border-brand-200 dark:border-brand-900">
                {paragraph.split("\n").map((line, lIdx) => (
                  <p key={lIdx} className="text-sm">
                    {line.replace(/^(\*|\d+\.)\s+/, "")}
                  </p>
                ))}
              </div>
            );
          }
          return (
            <p key={idx} className="text-sm sm:text-base">
              {paragraph}
            </p>
          );
        })}
      </div>

      {/* Tags */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
        {article.tags.split(",").map((t) => (
          <span
            key={t}
            className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 font-medium"
          >
            #{t.trim()}
          </span>
        ))}
      </div>

      {/* Crisis Callout Banner in Reader */}
      <div className="p-6 rounded-3xl bg-crisis-50 dark:bg-crisis-950/40 border border-crisis-200 dark:border-crisis-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-crisis-900 dark:text-crisis-200">
            Need immediate emotional support?
          </h4>
          <p className="text-xs text-crisis-700 dark:text-crisis-300 mt-0.5">
            Tele-MANAS counselors are available 24/7 across Karnataka and India in Kannada, Hindi, and English.
          </p>
        </div>
        <a
          href="tel:14416"
          className="px-5 py-2.5 rounded-xl bg-crisis-600 hover:bg-crisis-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shrink-0 shadow-md shadow-crisis-600/30"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Call 14416</span>
        </a>
      </div>
    </div>
  );
}
