import { NextRequest, NextResponse } from "next/server";
import { verifyPatientSessionToken } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("patient_session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const payload = verifyPatientSessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired." }, { status: 401 });
    }

    const patient = await prisma.patient.findUnique({
      where: { id: payload.patientId },
      select: {
        id: true,
        patientCode: true,
        name: true,
        contactEmail: true,
        phone: true,
        age: true,
        gender: true,
        riskStatus: true,
        assignedDoctorId: true,
        assignedDoctor: { select: { name: true, specialization: true } },
        consultations: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            patientCode: true,
            urgency: true,
            status: true,
            scheduledAt: true,
            telehealthLink: true,
            doctorMessage: true,
            clinicalSummary: true,
            treatmentPlan: true,
            prescriptions: true,
            suggestions: true,
            followUpDate: true,
            createdAt: true,
            doctor: {
              select: {
                id: true,
                name: true,
                specialization: true,
                hospital: true,
              },
            },
          },
        },
        createdAt: true,
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found." }, { status: 404 });
    }

    return NextResponse.json({ patient });
  } catch {
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
