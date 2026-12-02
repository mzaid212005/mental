import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const { roomId } = params;
    if (!roomId) {
      return NextResponse.json({ error: "Room ID is required." }, { status: 400 });
    }

    // Find consultation by matching telehealthLink containing roomId
    const consultation = await prisma.consultationRequest.findFirst({
      where: {
        OR: [
          { telehealthLink: { contains: roomId } },
          { id: roomId },
        ],
      },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
            hospital: true,
            email: true,
          },
        },
        patient: {
          select: {
            id: true,
            name: true,
            patientCode: true,
            contactEmail: true,
            phone: true,
            riskStatus: true,
            isRegistered: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    if (!consultation) {
      return NextResponse.json({
        success: true,
        room: {
          roomId,
          title: "Lunar Haven Telehealth Sanctuary",
          isAdHoc: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      consultation: {
        id: consultation.id,
        patientCode: consultation.patientCode,
        patientAlias: consultation.patient?.isRegistered ? consultation.patient.name : consultation.patientAlias,
        isRegistered: consultation.patient?.isRegistered || false,
        patientEmail: consultation.patient?.contactEmail || consultation.contactEmail,
        patientPhone: consultation.patient?.phone || consultation.contactPhone,
        urgency: consultation.urgency,
        chiefComplaint: consultation.chiefComplaint,
        assessmentType: consultation.assessmentType,
        assessmentScore: consultation.assessmentScore,
        assessmentSeverity: consultation.assessmentSeverity,
        q9SelfHarmFlag: consultation.q9SelfHarmFlag,
        status: consultation.status,
        scheduledAt: consultation.scheduledAt,
        doctorMessage: consultation.doctorMessage,
        clinicalSummary: consultation.clinicalSummary,
        treatmentPlan: consultation.treatmentPlan,
        prescriptions: consultation.prescriptions,
        suggestions: consultation.suggestions,
        followUpDate: consultation.followUpDate,
        doctor: consultation.doctor,
      },
    });
  } catch (error: any) {
    console.error("Error fetching telehealth room info:", error);
    return NextResponse.json(
      { error: "Failed to retrieve telehealth session." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const { roomId } = params;
    const body = await req.json();
    const {
      treatmentPlan,
      prescriptions,
      suggestions,
      clinicalSummary,
      followUpDate,
      doctorMessage,
    } = body;

    // Verify consultation
    const consultation = await prisma.consultationRequest.findFirst({
      where: {
        OR: [
          { telehealthLink: { contains: roomId } },
          { id: roomId },
        ],
      },
    });

    if (!consultation) {
      return NextResponse.json(
        { error: "No consultation found associated with this room." },
        { status: 404 }
      );
    }

    const updateData: any = {};
    if (treatmentPlan !== undefined) updateData.treatmentPlan = treatmentPlan;
    if (prescriptions !== undefined) updateData.prescriptions = prescriptions;
    if (suggestions !== undefined) updateData.suggestions = suggestions;
    if (clinicalSummary !== undefined) updateData.clinicalSummary = clinicalSummary;
    if (doctorMessage !== undefined) updateData.doctorMessage = doctorMessage;
    if (followUpDate !== undefined) {
      updateData.followUpDate = followUpDate ? new Date(followUpDate) : null;
    }

    const updated = await prisma.consultationRequest.update({
      where: { id: consultation.id },
      data: updateData,
      include: {
        doctor: {
          select: { name: true, specialization: true },
        },
      },
    });

    // Update patient clinical notes if available
    if (consultation.patientId) {
      const notesToSave = [
        clinicalSummary,
        treatmentPlan ? `Treatment Plan:\n${treatmentPlan}` : null,
        suggestions ? `Clinical Suggestions:\n${suggestions}` : null,
      ]
        .filter(Boolean)
        .join("\n\n");

      if (notesToSave) {
        await prisma.patient.update({
          where: { id: consultation.patientId },
          data: { clinicalNotes: notesToSave },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Treatment plan and clinical guidance sent to patient successfully.",
      consultation: updated,
    });
  } catch (error: any) {
    console.error("Error saving telehealth clinical guidance:", error);
    return NextResponse.json(
      { error: "Failed to save clinical guidance." },
      { status: 500 }
    );
  }
}
