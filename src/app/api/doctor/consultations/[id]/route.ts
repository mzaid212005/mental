import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken } from "@/lib/auth";

async function authenticateStaff(req: NextRequest) {
  const token =
    req.cookies.get("lunar_session")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  return verifySessionToken(token);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await authenticateStaff(req);
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Clinical staff login required." },
        { status: 401 }
      );
    }

    const { id } = params;
    const body = await req.json();
    const {
      status,
      scheduledAt,
      telehealthLink,
      doctorMessage,
      clinicalSummary,
      treatmentPlan,
      prescriptions,
      suggestions,
      followUpDate,
      assignedDoctorId,
    } = body;

    const existing = await prisma.consultationRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Consultation request not found." }, { status: 404 });
    }

    const updateData: any = {};

    if (status) {
      updateData.status = status;
    }

    if (scheduledAt) {
      updateData.scheduledAt = new Date(scheduledAt);
    }

    if (telehealthLink !== undefined) {
      // Normalize external meet links to in-app telehealth links if needed
      if (telehealthLink && telehealthLink.includes("meet.jit.si/")) {
        const roomId = telehealthLink.split("meet.jit.si/")[1]?.split("#")[0]?.split("?")[0];
        updateData.telehealthLink = `/telehealth/${roomId}`;
      } else {
        updateData.telehealthLink = telehealthLink;
      }
    } else if (status === "ACCEPTED" && !existing.telehealthLink) {
      // Auto-generate in-app secure WebRTC telehealth video room
      const safeRoomId = `LunarHaven-Telehealth-${existing.patientCode.replace(/[^a-zA-Z0-9]/g, "")}-${id.slice(-6)}`;
      updateData.telehealthLink = `/telehealth/${safeRoomId}`;
    }

    if (doctorMessage !== undefined) {
      updateData.doctorMessage = doctorMessage;
    }

    if (clinicalSummary !== undefined) {
      updateData.clinicalSummary = clinicalSummary;
    }

    if (treatmentPlan !== undefined) {
      updateData.treatmentPlan = treatmentPlan;
    }

    if (prescriptions !== undefined) {
      updateData.prescriptions = prescriptions;
    }

    if (suggestions !== undefined) {
      updateData.suggestions = suggestions;
    }

    if (followUpDate !== undefined) {
      updateData.followUpDate = followUpDate ? new Date(followUpDate) : null;
    }

    // If unassigned or reassigning
    if (assignedDoctorId) {
      updateData.doctorId = assignedDoctorId;
    } else if (!existing.doctorId && session.role === "DOCTOR") {
      updateData.doctorId = session.userId;
    }

    const updated = await prisma.consultationRequest.update({
      where: { id },
      data: updateData,
      include: {
        doctor: {
          select: { id: true, name: true, specialization: true, hospital: true },
        },
      },
    });

    // If clinicalSummary, treatmentPlan, or suggestions were provided, update patient's clinicalNotes as well
    const notesToSave = [clinicalSummary, treatmentPlan ? `Treatment: ${treatmentPlan}` : null, suggestions ? `Suggestions: ${suggestions}` : null]
      .filter(Boolean)
      .join("\n\n");
    if (notesToSave && existing.patientId) {
      await prisma.patient.update({
        where: { id: existing.patientId },
        data: {
          clinicalNotes: notesToSave,
        },
      });
    }

    return NextResponse.json({
      success: true,
      consultation: updated,
      message: `Consultation request successfully updated to ${updated.status}.`,
    });
  } catch (error: any) {
    console.error("Error updating consultation request:", error);
    return NextResponse.json(
      { error: "Failed to update consultation record." },
      { status: 500 }
    );
  }
}
