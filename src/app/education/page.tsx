import React from "react";
import Link from "next/link";
import { BookOpen, Sparkles, Clock, ArrowRight, Lightbulb, HelpCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import MythCard from "@/components/MythCard";

export const dynamic = "force-dynamic";

export default async function EducationPage() {
  const [myths, articles] = await Promise.all([
    prisma.mythBuster.findMany({ orderBy: { order: "asc" } }),
    prisma.psychoEducationResource.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-12 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-xs font-bold mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Module D: Psychoeducation & Stigma-Reduction</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Mental Health Education & Myth-Busters
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
          Destigmatizing emotional well-being for VTU engineering students and university youth through peer-reviewed clinical knowledge and actionable coping strategies.
        </p>
      </div>

      {/* Interactive Myth-Busters 3D Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-crisis-600" />
              <span>Interactive Myth vs. Fact Cards</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Click or tap on any card below to rotate it in 3D and reveal the clinical medical consensus.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myths.map((item) => (
            <MythCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Curated Resource Hub Section */}
      <section className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <span>Curated Recovery & Wellness Reads</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Bite-sized, practical protocols tailored for university exam stress, sleep deprivation, and seeking therapy in India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((article) => (
            <div
              key={article.id}
              className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                    {article.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{article.readTimeMinutes} min read</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors leading-snug">
                  <Link href={`/education/${article.slug}`}>{article.title}</Link>
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {article.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {article.tags.split(",").map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500"
                    >
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">
                  By {article.author || "Clinical Team"}
                </span>

                <Link
                  href={`/education/${article.slug}`}
                  className="flex items-center gap-1.5 text-xs font-bold text-brand-600 group-hover:text-brand-700"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
