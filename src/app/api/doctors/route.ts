import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const doctors = await prisma.clinicalUser.findMany({
      where: {
        role: "DOCTOR",
        isActive: true,
        isAcceptingPatients: true,
      },
      select: {
        id: true,
        name: true,
        specialization: true,
        hospital: true,
        bio: true,
        availableHours: true,
        licenseNumber: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      success: true,
      doctors,
    });
  } catch (error: any) {
    console.error("Error fetching doctor directory:", error);
    return NextResponse.json(
      { error: "Failed to retrieve clinical doctor roster." },
      { status: 500 }
    );
  }
}
