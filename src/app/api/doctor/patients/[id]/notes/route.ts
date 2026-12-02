import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken } from "@/lib/auth";

async function authenticateDoctorOrAdmin(req: NextRequest) {
  const token =
    req.cookies.get("lunar_session")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  return verifySessionToken(token);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await authenticateDoctorOrAdmin(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Doctor or Admin login required." }, { status: 401 });
    }

    const patientId = params.id;
    const body = await req.json();
    const { clinicalNotes, riskStatus } = body;

    const updateData: any = {};
    if (clinicalNotes !== undefined) updateData.clinicalNotes = String(clinicalNotes);
    if (riskStatus) updateData.riskStatus = String(riskStatus);

    const updated = await prisma.patient.update({
      where: { id: patientId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Clinical notes updated successfully.",
      patient: updated,
    });
  } catch (error: any) {
    console.error("Error saving clinical notes:", error);
    return NextResponse.json({ error: "Failed to update clinical observation." }, { status: 500 });
  }
}
