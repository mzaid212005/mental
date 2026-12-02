import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function authenticateDoctorOrAdmin(req: NextRequest) {
  const token =
    req.cookies.get("lunar_session")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  return verifySessionToken(token);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string; journalId: string } }
) {
  try {
    const session = await authenticateDoctorOrAdmin(req);
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Doctor or Admin credentials required." },
        { status: 401 }
      );
    }

    const { id: patientId, journalId } = params;
    const body = await req.json();
    const { feedback } = body;

    if (!feedback || typeof feedback !== "string" || feedback.trim().length === 0) {
      return NextResponse.json(
        { error: "Feedback notes cannot be empty." },
        { status: 400 }
      );
    }

    // Verify journal entry belongs to patient
    const journalEntry = await prisma.moodRecord.findFirst({
      where: {
        id: journalId,
        patientId: patientId,
      },
    });

    if (!journalEntry) {
      return NextResponse.json(
        { error: "Journal record not found for this patient." },
        { status: 404 }
      );
    }

    const updated = await prisma.moodRecord.update({
      where: { id: journalId },
      data: {
        doctorFeedback: feedback.trim(),
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Clinical feedback recorded successfully.",
      entry: updated,
    });
  } catch (error: any) {
    console.error("Error saving clinical journal feedback:", error);
    return NextResponse.json(
      { error: "Failed to record doctor feedback on journal entry." },
      { status: 500 }
    );
  }
}
