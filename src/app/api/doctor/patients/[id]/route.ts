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

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await authenticateDoctorOrAdmin(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Doctor or Admin login required." }, { status: 401 });
    }

    const patientId = params.id;

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        assignedDoctor: {
          select: { id: true, name: true, email: true, specialization: true, hospital: true },
        },
        assessments: {
          orderBy: { createdAt: "asc" },
        },
        moodEntries: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient record not found." }, { status: 404 });
    }

    // Prepare graph trajectory data points for PHQ-9 and GAD-7
    const phq9Trajectory = patient.assessments
      .filter((a) => a.type === "PHQ9")
      .map((a) => ({
        id: a.id,
        date: a.createdAt.toISOString().split("T")[0],
        timestamp: a.createdAt.toISOString(),
        score: a.score,
        severity: a.severity,
        crisisFlag: a.crisisFlag,
        q9Flag: a.q9Flag,
        doctorNotes: a.doctorNotes,
        answers: a.answers ? JSON.parse(a.answers) : null,
      }));

    const gad7Trajectory = patient.assessments
      .filter((a) => a.type === "GAD7")
      .map((a) => ({
        id: a.id,
        date: a.createdAt.toISOString().split("T")[0],
        timestamp: a.createdAt.toISOString(),
        score: a.score,
        severity: a.severity,
        crisisFlag: a.crisisFlag,
        doctorNotes: a.doctorNotes,
        answers: a.answers ? JSON.parse(a.answers) : null,
      }));

    const moodTrajectory = patient.moodEntries.map((m) => ({
      id: m.id,
      date: m.createdAt.toISOString().split("T")[0],
      timestamp: m.createdAt.toISOString(),
      mood: m.mood,
      score: m.score, // 1 to 5
      energyLevel: m.energyLevel, // 1 to 10
      notes: m.notes,
      tags: m.tags,
      doctorFeedback: m.doctorFeedback,
      reviewedAt: m.reviewedAt ? m.reviewedAt.toISOString() : null,
    }));

    return NextResponse.json({
      success: true,
      patient: {
        id: patient.id,
        patientCode: patient.patientCode,
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        contactEmail: patient.contactEmail,
        phone: patient.phone,
        isRegistered: patient.isRegistered,
        riskStatus: patient.riskStatus,
        clinicalNotes: patient.clinicalNotes,
        assignedDoctor: patient.assignedDoctor,
        createdAt: patient.createdAt,
        updatedAt: patient.updatedAt,
      },
      graphs: {
        phq9Trajectory,
        gad7Trajectory,
        moodTrajectory,
      },
    });
  } catch (error: any) {
    console.error("Error fetching patient details:", error);
    return NextResponse.json({ error: "Failed to retrieve individual patient records." }, { status: 500 });
  }
}
