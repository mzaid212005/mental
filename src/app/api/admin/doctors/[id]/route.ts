import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken, hashPassword } from "@/lib/auth";

async function authenticateAdmin(req: NextRequest) {
  const token =
    req.cookies.get("lunar_session")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  const session = verifySessionToken(token);
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

// PATCH /api/admin/doctors/[id] - Toggle active or update doctor details
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await authenticateAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }

    const doctorId = params.id;
    const body = await req.json();
    const { isActive, name, specialization, licenseNumber, hospital, phone, newPassword } = body;

    const updateData: any = {};
    if (typeof isActive === "boolean") updateData.isActive = isActive;
    if (name) updateData.name = String(name).trim();
    if (specialization) updateData.specialization = String(specialization).trim();
    if (licenseNumber !== undefined) updateData.licenseNumber = licenseNumber ? String(licenseNumber).trim() : null;
    if (hospital) updateData.hospital = String(hospital).trim();
    if (phone !== undefined) updateData.phone = phone ? String(phone).trim() : null;
    if (newPassword && String(newPassword).length >= 8) {
      updateData.passwordHash = hashPassword(newPassword);
    }

    const updated = await prisma.clinicalUser.update({
      where: { id: doctorId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        specialization: true,
        licenseNumber: true,
        hospital: true,
        phone: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Doctor record updated successfully.",
      doctor: updated,
    });
  } catch (error: any) {
    console.error("Error updating doctor:", error);
    return NextResponse.json({ error: "Failed to update doctor." }, { status: 500 });
  }
}
