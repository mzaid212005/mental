"use client";

import React, { useState } from "react";

export interface DonutSegment {
  label: string;
  count: number;
  percentage: number;
  color: string;
  ringColor?: string;
}

interface SeverityDonutChartProps {
  title: string;
  total: number;
  segments: DonutSegment[];
  subtitle?: string;
}

export default function SeverityDonutChart({
  title,
  total,
  segments,
  subtitle,
}: SeverityDonutChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // SVG Donut calculation
  const radius = 64;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;

  return (
    <div className="p-5 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-sm font-black text-white">{title}</h4>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
            N = {total}
          </span>
        </div>
        {subtitle && <p className="text-[11px] text-slate-400 mb-4">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-3">
        {/* SVG Donut */}
        <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
            {/* Background base ring */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="transparent"
              stroke="#1e293b"
              strokeWidth={strokeWidth}
            />

            {total === 0 ? (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="#334155"
                strokeWidth={strokeWidth}
              />
            ) : (
              segments.map((seg, idx) => {
                const strokeDasharray = `${(seg.percentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((cumulativePercent / 100) * circumference);
                cumulativePercent += seg.percentage;

                const isHovered = hoveredIdx === idx;

                return (
                  <circle
                    key={seg.label}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                );
              })
            )}
          </svg>

          {/* Center Info Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            {hoveredIdx !== null && segments[hoveredIdx] ? (
              <>
                <span className="text-xl font-black text-white">
                  {segments[hoveredIdx].percentage}%
                </span>
                <span className="text-[10px] text-slate-300 font-semibold line-clamp-1 max-w-[80px]">
                  {segments[hoveredIdx].label}
                </span>
                <span className="text-[9px] text-slate-400">
                  {segments[hoveredIdx].count} cases
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl font-black text-white">{total}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Triage
                </span>
              </>
            )}
          </div>
        </div>

        {/* Legend with Percentages */}
        <div className="flex-1 w-full space-y-2">
          {segments.map((seg, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={seg.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between p-1.5 px-2.5 rounded-xl transition-all cursor-pointer ${
                  isHovered ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-xs font-medium text-slate-200">{seg.label}</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-xs font-bold text-white">{seg.percentage}%</span>
                  <span className="text-[10px] text-slate-400">({seg.count})</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
