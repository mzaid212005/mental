import { NextRequest, NextResponse } from "next/server";
import { evaluateAssessment } from "@/lib/assessment-engine";
import { AssessmentSubmission } from "@/types";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AssessmentSubmission;

    if (!body || !body.type || !body.answers) {
      return NextResponse.json(
        { success: false, error: "Invalid submission payload. 'type' and 'answers' are required." },
        { status: 400 }
      );
    }

    const result = evaluateAssessment(body);

    // Save anonymized record for statistical health reporting
    try {
      await prisma.assessmentRecord.create({
        data: {
          type: result.type,
          score: result.totalScore,
          severity: result.severityTier,
          crisisFlag: result.isCrisis,
          q9Flag: result.q9Triggered || false,
          answers: JSON.stringify(body.answers),
        },
      });
    } catch (dbErr) {
      console.warn("Could not save anonymous assessment record to database:", dbErr);
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Assessment scoring error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to calculate assessment score" },
      { status: 500 }
    );
  }
}
