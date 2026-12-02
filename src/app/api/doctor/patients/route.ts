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

export async function GET(req: NextRequest) {
  try {
    const session = await authenticateDoctorOrAdmin(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Doctor or Admin login required." }, { status: 401 });
    }

    // If Admin, can view all patients; if Doctor, view assigned or all clinic patients
    const whereClause: any = {};
    if (session.role === "DOCTOR") {
      // By default show assigned or unassigned, or all if requested
      const url = new URL(req.url);
      const onlyMine = url.searchParams.get("onlyMine") === "true";
      if (onlyMine) {
        whereClause.assignedDoctorId = session.userId;
      }
    }

    const patients = await prisma.patient.findMany({
      where: whereClause,
      include: {
        assignedDoctor: {
          select: { id: true, name: true, email: true, specialization: true },
        },
        assessments: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            type: true,
            score: true,
            severity: true,
            crisisFlag: true,
            q9Flag: true,
            createdAt: true,
          },
        },
        _count: {
          select: { assessments: true, moodEntries: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const formatted = patients.map((p) => {
      const latestPhq9 = p.assessments.find((a) => a.type === "PHQ9");
      const latestGad7 = p.assessments.find((a) => a.type === "GAD7");
      const hasQ9Alert = p.assessments.some((a) => a.q9Flag);

      return {
        id: p.id,
        patientCode: p.patientCode,
        name: p.name,
        age: p.age,
        gender: p.gender,
        contactEmail: p.contactEmail,
        phone: p.phone,
        isRegistered: p.isRegistered,
        riskStatus: p.riskStatus,
        clinicalNotes: p.clinicalNotes,
        assignedDoctor: p.assignedDoctor,
        totalAssessments: p._count.assessments,
        totalMoodEntries: p._count.moodEntries,
        latestPhq9: latestPhq9
          ? { score: latestPhq9.score, severity: latestPhq9.severity, date: latestPhq9.createdAt }
          : null,
        latestGad7: latestGad7
          ? { score: latestGad7.score, severity: latestGad7.severity, date: latestGad7.createdAt }
          : null,
        hasQ9Alert,
        updatedAt: p.updatedAt,
      };
    });

    return NextResponse.json({
      success: true,
      patients: formatted,
    });
  } catch (error: any) {
    console.error("Error fetching patient directory:", error);
    return NextResponse.json({ error: "Failed to fetch patient records." }, { status: 500 });
  }
}
