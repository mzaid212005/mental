import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function authenticateStaff(req: NextRequest) {
  const token =
    req.cookies.get("lunar_session")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  return verifySessionToken(token);
}

export async function GET(req: NextRequest) {
  try {
    const session = await authenticateStaff(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Clinical staff login required." }, { status: 401 });
    }

    // 1. Fetch all assessment records
    const allAssessments = await prisma.assessmentRecord.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        type: true,
        score: true,
        severity: true,
        crisisFlag: true,
        q9Flag: true,
        createdAt: true,
      },
    });

    const totalAssessments = allAssessments.length;

    // 2. Fetch all patients
    const allPatients = await prisma.patient.findMany({
      select: {
        id: true,
        riskStatus: true,
        assignedDoctorId: true,
      },
    });

    const totalPatients = allPatients.length;

    // 3. Fetch doctors count
    const totalDoctors = await prisma.clinicalUser.count({
      where: { role: "DOCTOR", isActive: true },
    });

    // 3b. Fetch mood journal logs for clinic-wide monitoring
    const allMoodRecords = await prisma.moodRecord.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        mood: true,
        score: true,
        energyLevel: true,
        tags: true,
        createdAt: true,
      },
    });

    const totalMoodEntries = allMoodRecords.length;
    const moodDist = {
      great: allMoodRecords.filter((m) => m.mood === "great").length,
      good: allMoodRecords.filter((m) => m.mood === "good").length,
      neutral: allMoodRecords.filter((m) => m.mood === "neutral").length,
      low: allMoodRecords.filter((m) => m.mood === "low").length,
      distressed: allMoodRecords.filter((m) => m.mood === "distressed").length,
    };

    const avgMoodScore = totalMoodEntries > 0
      ? Number((allMoodRecords.reduce((acc, m) => acc + m.score, 0) / totalMoodEntries).toFixed(1))
      : 3.0;

    const avgMoodEnergy = totalMoodEntries > 0
      ? Number((allMoodRecords.reduce((acc, m) => acc + m.energyLevel, 0) / totalMoodEntries).toFixed(1))
      : 5.0;

    // 4. Calculate Severity Percentages for PHQ-9
    const phq9List = allAssessments.filter((a) => a.type === "PHQ9");
    const phq9Total = phq9List.length || 1;

    const phq9Counts = {
      minimal: phq9List.filter((a) => a.severity.toLowerCase().includes("minimal")).length,
      mild: phq9List.filter((a) => a.severity.toLowerCase().includes("mild")).length,
      moderate: phq9List.filter((a) => a.severity.toLowerCase() === "moderate").length,
      moderatelySevere: phq9List.filter((a) => a.severity.toLowerCase().includes("moderately severe")).length,
      severe: phq9List.filter((a) => a.severity.toLowerCase() === "severe").length,
    };

    const phq9Percentages = {
      minimal: Number(((phq9Counts.minimal / phq9Total) * 100).toFixed(1)),
      mild: Number(((phq9Counts.mild / phq9Total) * 100).toFixed(1)),
      moderate: Number(((phq9Counts.moderate / phq9Total) * 100).toFixed(1)),
      moderatelySevere: Number(((phq9Counts.moderatelySevere / phq9Total) * 100).toFixed(1)),
      severe: Number(((phq9Counts.severe / phq9Total) * 100).toFixed(1)),
    };

    // 5. Calculate Severity Percentages for GAD-7
    const gad7List = allAssessments.filter((a) => a.type === "GAD7");
    const gad7Total = gad7List.length || 1;

    const gad7Counts = {
      minimal: gad7List.filter((a) => a.severity.toLowerCase().includes("minimal")).length,
      mild: gad7List.filter((a) => a.severity.toLowerCase().includes("mild")).length,
      moderate: gad7List.filter((a) => a.severity.toLowerCase() === "moderate").length,
      severe: gad7List.filter((a) => a.severity.toLowerCase() === "severe").length,
    };

    const gad7Percentages = {
      minimal: Number(((gad7Counts.minimal / gad7Total) * 100).toFixed(1)),
      mild: Number(((gad7Counts.mild / gad7Total) * 100).toFixed(1)),
      moderate: Number(((gad7Counts.moderate / gad7Total) * 100).toFixed(1)),
      severe: Number(((gad7Counts.severe / gad7Total) * 100).toFixed(1)),
    };

    // 6. Crisis Escalation & Question 9 Safety Rates
    const totalCrisisTriggered = allAssessments.filter((a) => a.crisisFlag).length;
    const crisisPercentage = totalAssessments > 0
      ? Number(((totalCrisisTriggered / totalAssessments) * 100).toFixed(1))
      : 0;

    const totalQ9Flagged = allAssessments.filter((a) => a.q9Flag).length;
    const q9Percentage = phq9List.length > 0
      ? Number(((totalQ9Flagged / phq9List.length) * 100).toFixed(1))
      : 0;

    // 7. Patient Risk Tiers
    const patientRiskCounts = {
      low: allPatients.filter((p) => p.riskStatus === "LOW").length,
      moderate: allPatients.filter((p) => p.riskStatus === "MODERATE").length,
      high: allPatients.filter((p) => p.riskStatus === "HIGH").length,
      severeCrisis: allPatients.filter((p) => p.riskStatus === "SEVERE_CRISIS").length,
    };

    const patientRiskPercentages = {
      low: totalPatients > 0 ? Number(((patientRiskCounts.low / totalPatients) * 100).toFixed(1)) : 0,
      moderate: totalPatients > 0 ? Number(((patientRiskCounts.moderate / totalPatients) * 100).toFixed(1)) : 0,
      high: totalPatients > 0 ? Number(((patientRiskCounts.high / totalPatients) * 100).toFixed(1)) : 0,
      severeCrisis: totalPatients > 0 ? Number(((patientRiskCounts.severeCrisis / totalPatients) * 100).toFixed(1)) : 0,
    };

    // 8. Longitudinal Timeline Trend (Aggregated by day)
    const timelineMap: Record<string, { date: string; phq9Sum: number; phq9Count: number; gad7Sum: number; gad7Count: number; crisisCount: number; total: number }> = {};

    for (const a of allAssessments) {
      const dateKey = a.createdAt.toISOString().split("T")[0];
      if (!timelineMap[dateKey]) {
        timelineMap[dateKey] = {
          date: dateKey,
          phq9Sum: 0,
          phq9Count: 0,
          gad7Sum: 0,
          gad7Count: 0,
          crisisCount: 0,
          total: 0,
        };
      }
      timelineMap[dateKey].total += 1;
      if (a.crisisFlag) timelineMap[dateKey].crisisCount += 1;
      if (a.type === "PHQ9") {
        timelineMap[dateKey].phq9Sum += a.score;
        timelineMap[dateKey].phq9Count += 1;
      } else if (a.type === "GAD7") {
        timelineMap[dateKey].gad7Sum += a.score;
        timelineMap[dateKey].gad7Count += 1;
      }
    }

    const timeline = Object.values(timelineMap).map((entry) => ({
      date: entry.date,
      totalAssessments: entry.total,
      crisisCount: entry.crisisCount,
      avgPhq9: entry.phq9Count > 0 ? Number((entry.phq9Sum / entry.phq9Count).toFixed(1)) : null,
      avgGad7: entry.gad7Count > 0 ? Number((entry.gad7Sum / entry.gad7Count).toFixed(1)) : null,
    }));

    return NextResponse.json({
      success: true,
      summary: {
        totalAssessments,
        totalPatients,
        totalDoctors,
        totalMoodEntries,
        totalCrisisTriggered,
        crisisPercentage,
        totalQ9Flagged,
        q9Percentage,
      },
      mood: {
        total: totalMoodEntries,
        counts: moodDist,
        avgScore: avgMoodScore,
        avgEnergy: avgMoodEnergy,
        percentages: {
          great: totalMoodEntries > 0 ? Number(((moodDist.great / totalMoodEntries) * 100).toFixed(1)) : 0,
          good: totalMoodEntries > 0 ? Number(((moodDist.good / totalMoodEntries) * 100).toFixed(1)) : 0,
          neutral: totalMoodEntries > 0 ? Number(((moodDist.neutral / totalMoodEntries) * 100).toFixed(1)) : 0,
          low: totalMoodEntries > 0 ? Number(((moodDist.low / totalMoodEntries) * 100).toFixed(1)) : 0,
          distressed: totalMoodEntries > 0 ? Number(((moodDist.distressed / totalMoodEntries) * 100).toFixed(1)) : 0,
        },
      },
      phq9: {
        total: phq9List.length,
        counts: phq9Counts,
        percentages: phq9Percentages,
      },
      gad7: {
        total: gad7List.length,
        counts: gad7Counts,
        percentages: gad7Percentages,
      },
      patientRisk: {
        total: totalPatients,
        counts: patientRiskCounts,
        percentages: patientRiskPercentages,
      },
      timeline,
    });
  } catch (error: any) {
    console.error("Overall analytics error:", error);
    return NextResponse.json({ error: "Failed to generate analytics data." }, { status: 500 });
  }
}
