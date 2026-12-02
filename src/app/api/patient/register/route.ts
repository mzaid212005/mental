import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hashPassword, createPatientSessionToken } from "@/lib/auth";

function generatePatientCode(): string {
  return `PT-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, password, age, gender } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Check if email already registered
    const existing = await prisma.patient.findFirst({
      where: { contactEmail: normalizedEmail },
    });
    if (existing && existing.isRegistered) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);

    // Generate unique patient code
    let patientCode = generatePatientCode();
    let attempts = 0;
    while (attempts < 10) {
      const taken = await prisma.patient.findUnique({ where: { patientCode } });
      if (!taken) break;
      patientCode = generatePatientCode();
      attempts++;
    }

    let patient;
    if (existing) {
      // Upgrade anonymous patient to registered
      patient = await prisma.patient.update({
        where: { id: existing.id },
        data: {
          name: String(name).trim(),
          contactEmail: normalizedEmail,
          phone: phone ? String(phone).trim() : null,
          passwordHash,
          isRegistered: true,
          age: age ? Number(age) : null,
          gender: gender || null,
          lastLoginAt: new Date(),
        },
      });
    } else {
      patient = await prisma.patient.create({
        data: {
          patientCode,
          name: String(name).trim(),
          contactEmail: normalizedEmail,
          phone: phone ? String(phone).trim() : null,
          passwordHash,
          isRegistered: true,
          age: age ? Number(age) : null,
          gender: gender || null,
          lastLoginAt: new Date(),
        },
      });
    }

    const token = createPatientSessionToken({
      id: patient.id,
      patientCode: patient.patientCode,
      email: patient.contactEmail!,
      name: patient.name,
      phone: patient.phone,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome, ${patient.name}! Your patient code is ${patient.patientCode}`,
      patient: {
        id: patient.id,
        patientCode: patient.patientCode,
        name: patient.name,
        email: patient.contactEmail,
        phone: patient.phone,
      },
      token,
    });

    response.cookies.set({
      name: "patient_session",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error("Patient register error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
