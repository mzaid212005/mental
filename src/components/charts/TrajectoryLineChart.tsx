"use client";

import React, { useState } from "react";
import { AlertCircle, Calendar, Sparkles } from "lucide-react";

export interface TrajectoryPoint {
  id: string;
  date: string;
  timestamp: string;
  score: number;
  severity: string;
  crisisFlag: boolean;
  q9Flag?: boolean;
  doctorNotes?: string | null;
  answers?: number[] | null;
}

interface TrajectoryLineChartProps {
  title: string;
  type: "PHQ9" | "GAD7";
  points: TrajectoryPoint[];
  maxScore?: number;
}

export default function TrajectoryLineChart({
  title,
  type,
  points,
  maxScore = type === "PHQ9" ? 27 : 21,
}: TrajectoryLineChartProps) {
  const [activePoint, setActivePoint] = useState<TrajectoryPoint | null>(
    points.length > 0 ? points[points.length - 1] : null
  );

  if (points.length === 0) {
    return (
      <div className="p-8 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl text-center space-y-2">
        <p className="text-sm font-semibold text-slate-300">No assessment records found for this trajectory.</p>
        <p className="text-xs text-slate-500">Patient has not completed this assessment questionnaire yet.</p>
      </div>
    );
  }

  // Chart dimensions
  const width = 640;
  const height = 240;
  const paddingX = 48;
  const paddingY = 32;

  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  // Coordinate mapping
  const getCoordinates = (pt: TrajectoryPoint, index: number) => {
    const x = points.length === 1
      ? width / 2
      : paddingX + (index / (points.length - 1)) * chartW;
    const y = paddingY + chartH - (pt.score / maxScore) * chartH;
    return { x, y };
  };

  // Build SVG path
  const coords = points.map((p, i) => getCoordinates(p, i));
  const linePath = coords.reduce(
    (acc, curr, idx) => (idx === 0 ? `M ${curr.x},${curr.y}` : `${acc} L ${curr.x},${curr.y}`),
    ""
  );

  const areaPath =
    points.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x},${paddingY + chartH} L ${coords[0].x},${paddingY + chartH} Z`
      : "";

  // Clinical threshold guidelines
  const getThresholdY = (score: number) => paddingY + chartH - (score / maxScore) * chartH;
  const mildY = getThresholdY(5);
  const modY = getThresholdY(10);
  const sevY = getThresholdY(15);

  // Direction trend
  const firstScore = points[0].score;
  const latestScore = points[points.length - 1].score;
  const scoreDiff = latestScore - firstScore;

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-base font-black text-white">{title}</h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
              Longitudinal Graph
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {points.length} clinical evaluations recorded across timeline
          </p>
        </div>

        {/* Trend summary badge */}
        <div className="flex items-center gap-2">
          {scoreDiff < 0 ? (
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <span>↓ Remission: {Math.abs(scoreDiff)} pts improvement</span>
            </span>
          ) : scoreDiff > 0 ? (
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
              <span>↑ Escalation: +{scoreDiff} pts increase</span>
            </span>
          ) : (
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              Stable Score
            </span>
          )}
        </div>
      </div>

      {/* SVG Chart Stage */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[500px] select-none"
        >
          <defs>
            <linearGradient id={`grad-${type}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Clinical Reference Threshold Lines */}
          <line
            x1={paddingX}
            y1={sevY}
            x2={width - paddingX}
            y2={sevY}
            stroke="#EF4444"
            strokeDasharray="4 4"
            strokeWidth="1"
            opacity="0.4"
          />
          <text
            x={width - paddingX + 6}
            y={sevY + 3}
            fill="#EF4444"
            fontSize="9"
            fontFamily="sans-serif"
            opacity="0.8"
          >
            Severe (≥15)
          </text>

          <line
            x1={paddingX}
            y1={modY}
            x2={width - paddingX}
            y2={modY}
            stroke="#F59E0B"
            strokeDasharray="4 4"
            strokeWidth="1"
            opacity="0.4"
          />
          <text
            x={width - paddingX + 6}
            y={modY + 3}
            fill="#F59E0B"
            fontSize="9"
            fontFamily="sans-serif"
            opacity="0.8"
          >
            Mod (≥10)
          </text>

          <line
            x1={paddingX}
            y1={mildY}
            x2={width - paddingX}
            y2={mildY}
            stroke="#10B981"
            strokeDasharray="4 4"
            strokeWidth="1"
            opacity="0.3"
          />
          <text
            x={width - paddingX + 6}
            y={mildY + 3}
            fill="#10B981"
            fontSize="9"
            fontFamily="sans-serif"
            opacity="0.8"
          >
            Mild (≥5)
          </text>

          {/* Area Fill */}
          {areaPath && <path d={areaPath} fill={`url(#grad-${type})`} />}

          {/* Trajectory Connecting Line */}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#60A5FA"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points */}
          {points.map((pt, idx) => {
            const { x, y } = coords[idx];
            const isSelected = activePoint?.id === pt.id;

            return (
              <g
                key={pt.id}
                className="cursor-pointer group"
                onClick={() => setActivePoint(pt)}
              >
                {/* Question 9 Alert Glow Pulsing Beacon */}
                {pt.q9Flag && (
                  <circle
                    cx={x}
                    cy={y}
                    r="12"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2"
                    className="animate-ping"
                    opacity="0.75"
                  />
                )}

                {/* Outer ring */}
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? "8" : "6"}
                  fill={pt.q9Flag ? "#EF4444" : pt.score >= 15 ? "#F59E0B" : "#3B82F6"}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? "3" : "2"}
                  className="transition-all duration-200"
                />

                {/* Score Number Pill above point */}
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {pt.score}
                </text>

                {/* Date label on X-axis */}
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="9"
                >
                  {pt.date}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Point Inspection Panel */}
      {activePoint && (
        <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-slate-300 font-mono">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span>{activePoint.date}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Score:</span>
              <span className="font-bold text-white text-sm font-mono">{activePoint.score} / {maxScore}</span>
            </div>

            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
              activePoint.score >= 15
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                : activePoint.score >= 10
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
            }`}>
              {activePoint.severity}
            </span>

            {activePoint.q9Flag && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-600 text-white animate-pulse flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>Q9 Self-Harm Flagged</span>
              </span>
            )}
          </div>

          {activePoint.doctorNotes && (
            <p className="text-[11px] text-amber-200/90 italic line-clamp-1 max-w-sm">
              &ldquo;{activePoint.doctorNotes}&rdquo;
            </p>
          )}
        </div>
      )}
    </div>
  );
}
