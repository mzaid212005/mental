import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code")?.trim().toUpperCase();
    const id = url.searchParams.get("id")?.trim();

    if (!code && !id) {
      return NextResponse.json(
        { error: "Patient Code (e.g. PT-1042) or Consultation ID is required." },
        { status: 400 }
      );
    }

    const whereClause: any = {};
    if (id) {
      whereClause.id = id;
    } else if (code) {
      whereClause.patientCode = code;
    }

    // Find the most recent consultation for this code or id
    const consultation = await prisma.consultationRequest.findFirst({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
            hospital: true,
            bio: true,
            availableHours: true,
          },
        },
      },
    });

    if (!consultation) {
      return NextResponse.json(
        { error: `No consultation found matching code '${code || id}'. Please double-check your code.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      consultation: {
        id: consultation.id,
        patientCode: consultation.patientCode,
        patientAlias: consultation.patientAlias,
        urgency: consultation.urgency,
        preferredLanguage: consultation.preferredLanguage,
        chiefComplaint: consultation.chiefComplaint,
        assessmentType: consultation.assessmentType,
        assessmentScore: consultation.assessmentScore,
        assessmentSeverity: consultation.assessmentSeverity,
        q9SelfHarmFlag: consultation.q9SelfHarmFlag,
        status: consultation.status,
        scheduledAt: consultation.scheduledAt,
        telehealthLink: consultation.telehealthLink,
        doctorMessage: consultation.doctorMessage,
        clinicalSummary: consultation.clinicalSummary,
        treatmentPlan: consultation.treatmentPlan,
        prescriptions: consultation.prescriptions,
        suggestions: consultation.suggestions,
        followUpDate: consultation.followUpDate,
        createdAt: consultation.createdAt,
        updatedAt: consultation.updatedAt,
        doctor: consultation.doctor || {
          name: "On-Call Clinical Triage Team",
          specialization: "Psychosocial Support & Student Wellness",
          hospital: "State Mental Health Authority / NIMHANS",
          availableHours: "24/7 Monitoring",
        },
      },
    });
  } catch (error: any) {
    console.error("Error looking up consultation status:", error);
    return NextResponse.json(
      { error: "Failed to retrieve consultation details." },
      { status: 500 }
    );
  }
}
