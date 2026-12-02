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
      return NextResponse.json(
        { error: "Unauthorized. Doctor or Admin login required." },
        { status: 401 }
      );
    }

    const whereClause: any = {};
    if (session.role === "DOCTOR") {
      // Doctor can see their assigned consultations OR unassigned pending ones
      whereClause.OR = [
        { doctorId: session.userId },
        { doctorId: null, status: "PENDING" },
      ];
    }

    const consultations = await prisma.consultationRequest.findMany({
      where: whereClause,
      include: {
        doctor: {
          select: { id: true, name: true, email: true, specialization: true },
        },
        patient: {
          select: {
            id: true,
            patientCode: true,
            name: true,
            contactEmail: true,
            phone: true,
            isRegistered: true,
            riskStatus: true,
            clinicalNotes: true,
            _count: { select: { assessments: true, moodEntries: true } },
          },
        },
      },
      orderBy: [
        { urgency: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({
      success: true,
      consultations,
    });
  } catch (error: any) {
    console.error("Error fetching doctor consultation queue:", error);
    return NextResponse.json(
      { error: "Failed to retrieve consultation queue." },
      { status: 500 }
    );
  }
}
