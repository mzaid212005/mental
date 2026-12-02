import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifySessionToken, hashPassword } from "@/lib/auth";

// Helper to authenticate Admin
async function authenticateAdmin(req: NextRequest) {
  const token =
    req.cookies.get("lunar_session")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) return null;
  const session = verifySessionToken(token);
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

// GET /api/admin/doctors - List all doctors
export async function GET(req: NextRequest) {
  try {
    const admin = await authenticateAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }

    const doctors = await prisma.clinicalUser.findMany({
      where: { role: "DOCTOR" },
      select: {
        id: true,
        email: true,
        name: true,
        specialization: true,
        licenseNumber: true,
        hospital: true,
        phone: true,
        isActive: true,
        securityScore: true,
        lastLoginAt: true,
        createdAt: true,
        _count: {
          select: { assignedPatients: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      doctors: doctors.map((doc) => ({
        ...doc,
        patientCount: doc._count.assignedPatients,
      })),
    });
  } catch (error: any) {
    console.error("Error fetching doctors:", error);
    return NextResponse.json({ error: "Failed to retrieve doctor directory." }, { status: 500 });
  }
}

// POST /api/admin/doctors - Admin creates new doctor account
export async function POST(req: NextRequest) {
  try {
    const admin = await authenticateAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
    }

    const body = await req.json();
    const { email, password, name, specialization, licenseNumber, hospital, phone } = body;

    // Validation
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Doctor email, password, and full name are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { error: "Doctor password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existing = await prisma.clinicalUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A clinical account with this email address already exists." },
        { status: 409 }
      );
    }

    // Hash password with PBKDF2
    const passwordHash = hashPassword(password);

    // Create doctor
    const newDoctor = await prisma.clinicalUser.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: String(name).trim(),
        role: "DOCTOR",
        specialization: specialization ? String(specialization).trim() : "General Psychiatrist / Psychologist",
        licenseNumber: licenseNumber ? String(licenseNumber).trim() : null,
        hospital: hospital ? String(hospital).trim() : "VTU Mental Health Network",
        phone: phone ? String(phone).trim() : null,
        isActive: true,
        securityScore: 1.0, // Initial verified score
      },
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
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Doctor account for ${newDoctor.name} created successfully.`,
        doctor: newDoctor,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating doctor:", error);
    return NextResponse.json({ error: "Failed to create doctor account." }, { status: 500 });
  }
}
